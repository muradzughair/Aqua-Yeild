/* =========================================================================
   AquaYield — AI assistant (Google Gemini).

   - Watches live readings and asks the AI only when a problem lasts.
   - Shows built-in emergency steps at once; the AI's answer replaces them.
   - Keeps inside the free daily limit.

   The key is read from js/config.js (git-ignored). It is still visible to
   anyone who can open this page, so move the call to a small server before
   putting the dashboard online.

   Loaded after app.js and uses its data (tanks, readingsByTank, liveTanks…).
   ========================================================================= */
const AI_CONFIG = window.AQUAYIELD_AI_CONFIG || {};

const AI_SETTINGS = {
  dailyLimit: { alert:10, question:9, summary:1 },   // free plan: 20 requests a day
  perMinute: 5,                                      // free plan; questions leave one spare for alerts
  holdMs: { crit:10 * 1000, warn:60 * 1000 },        // how long a problem must last
  repeatMs: 30 * 60 * 1000,                          // same problem, same tank
  retryAfterErrorMs: 5 * 60 * 1000,
  timeoutMs: 90 * 1000,
  trendMs: 10 * 60 * 1000,
  logSize: 20,
};

/* ---------------- small storage helpers ---------------- */
function aiLoad(name, fallback){
  try{ return JSON.parse(localStorage.getItem('__aquayield_ai_' + name + '__')) || fallback; }catch(e){ return fallback; }
}
function aiSave(name, value){
  try{ localStorage.setItem('__aquayield_ai_' + name + '__', JSON.stringify(value)); }catch(e){}
}

/* ---------------- daily limit ---------------- */
/* Google resets the daily quota at midnight Pacific time. */
function quotaDay(){ return new Date().toLocaleDateString('en-CA', { timeZone:'America/Los_Angeles' }); }
function aiUsage(){
  const u = aiLoad('usage', null);
  return u && u.day === quotaDay() ? u : { day: quotaDay(), alert:0, question:0, summary:0, sent:[] };
}
function aiLeft(kind){ return Math.max(0, AI_SETTINGS.dailyLimit[kind] - aiUsage()[kind]); }
function aiSentLastMinute(){ return aiUsage().sent.filter(ts => Date.now() - ts < 60000).length; }
function aiCountRequest(kind){
  const u = aiUsage();
  u[kind]++;
  u.sent = u.sent.filter(ts => Date.now() - ts < 60000).concat(Date.now());
  aiSave('usage', u);
}

/* ---------------- what the AI is told ---------------- */
function currentProblems(tankId){
  const readings = readingsByTank[tankId] || {};
  return Object.keys(WaterQuality.LIMITS).map(key => {
    const sev = WaterQuality.severity(key, readings);
    if(sev !== 'warn' && sev !== 'crit') return null;
    const l = WaterQuality.LIMITS[key], judged = WaterQuality.judged(key, readings);
    const value = key === 'ammonia' ? toxicAmmoniaText(readings) : `${WaterQuality.format(key, judged)} ${l.unit}`.trim();
    return { key, sev, dir: judged < l.safeMin ? 'low' : 'high', value };
  }).filter(Boolean);
}

function trendText(tankId){
  const samples = readingHistory[tankId] || [];
  if(samples.length < 2) return 'No changes recorded yet.';
  const now = Date.now(), latest = samples[samples.length - 1];
  const start = samples.filter(x => now - x.ts >= AI_SETTINGS.trendMs).pop() || samples[0];
  const minutes = Math.max(1, Math.round((now - start.ts) / 60000));
  const changes = Object.keys(FishExpert.NAMES)
    .filter(k => k !== 'ammonia' && start.readings[k] !== undefined && start.readings[k] !== latest.readings[k])
    .map(k => `${FishExpert.NAMES[k].en} ${WaterQuality.format(k, start.readings[k])} -> ${WaterQuality.format(k, latest.readings[k])}`);
  if(start.readings.ammonia !== latest.readings.ammonia){
    changes.push(`total ammonia ${start.readings.ammonia} -> ${latest.readings.ammonia}`);
  }
  const span = `in the last ${Math.min(minutes, AI_SETTINGS.trendMs / 60000)} min`;
  return changes.length ? `Changed ${span}: ${changes.join('; ')}` : `No change ${span}.`;
}

function tankContext(tankId){
  if(!liveTanks.has(tankId)) return `## Tank ${tankId}\nNo live readings: the sensor box is not connected.`;
  const readings = readingsByTank[tankId];
  const words = { ok:'safe', warn:'WARNING', crit:'CRITICAL' };
  const lines = Object.keys(FishExpert.NAMES).map(key => {
    const l = WaterQuality.LIMITS[key], sev = WaterQuality.severity(key, readings);
    if(readings[key] === undefined) return `- ${FishExpert.NAMES[key].en}: no reading`;
    const value = `${WaterQuality.format(key, readings[key])} ${l.unit}`.trim();
    return key === 'ammonia'
      ? `- total ammonia: ${value}; toxic part ${toxicAmmoniaText(readings) || 'unknown'} (${words[sev] || 'unknown'})`
      : `- ${FishExpert.NAMES[key].en}: ${value} (${words[sev]})`;
  });
  return `## Tank ${tankId} — software status: ${words[WaterQuality.worst(readings)]}\n${lines.join('\n')}\n${trendText(tankId)}`;
}

function farmContext(){
  const events = recentEvents.slice(0, 12)
    .map(e => `- ${new Date(e.ts).toLocaleTimeString('en-GB')} ${e.tank ? e.tank + ': ' : ''}${e.text}`).join('\n');
  return `Local time: ${new Date().toLocaleString('en-GB', { weekday:'long', hour:'2-digit', minute:'2-digit', day:'numeric', month:'long', year:'numeric' })}

# LIVE READINGS
${tanks.map(t => tankContext(t.id)).join('\n\n')}

# RECENT EVENTS (newest first)
${events || 'None.'}`;
}

/* ---------------- Gemini ---------------- */
class AiError extends Error {
  constructor(reason, detail){ super(detail || reason); this.reason = reason; }
}

async function askGemini(kind, task){
  if(!AI_CONFIG.apiKey || AI_CONFIG.apiKey.startsWith('PASTE_')) throw new AiError('nokey');
  if(aiLeft(kind) <= 0) throw new AiError('limit');
  aiCountRequest(kind);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_SETTINGS.timeoutMs);
  let data;
  try{
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(AI_CONFIG.model)}:generateContent`;
    const res = await fetch(url, {
      method:'POST',
      headers:{ 'Content-Type':'application/json', 'x-goog-api-key': AI_CONFIG.apiKey },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction:{ parts:[{ text: FishExpert.systemPrompt(FARM_PROFILE) }] },
        contents:[{ role:'user', parts:[{ text: `${farmContext()}\n\n# TASK\n${task}` }] }],
        generationConfig:{
          responseMimeType:'application/json',
          responseSchema: FishExpert.RESPONSE_SCHEMA,
          thinkingConfig:{ thinkingLevel:'low' },
        },
      }),
    });
    if(!res.ok){
      const detail = await res.text().catch(() => '');
      console.error('Gemini error', res.status, detail.slice(0, 500));
      throw new AiError(res.status === 429 ? 'quota' : [400,401,403,404].includes(res.status) ? 'config' : 'busy');
    }
    data = await res.json();
  }catch(e){
    if(e instanceof AiError) throw e;
    throw new AiError(controller.signal.aborted ? 'slow' : 'offline', e.message);
  }finally{
    clearTimeout(timer);
  }
  return readAnswer(data);
}

function readAnswer(data){
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const text = parts.filter(p => !p.thought && p.text).map(p => p.text).join('');
  let answer;
  try{ answer = JSON.parse(text); }catch(e){ throw new AiError('badanswer'); }
  if(answer?.in_scope === false) return { inScope:false, reports:[] };

  const isText = t => t && typeof t.en === 'string' && typeof t.ar === 'string';
  const reports = (Array.isArray(answer?.reports) ? answer.reports : [])
    .filter(r => isText(r.problem) && isText(r.cause) && isText(r.recheck) && Array.isArray(r.actions)
      && (r.tank === 0 || tanks.some(t => t.id === r.tank)))
    .map(r => ({
      tank: r.tank,
      level: safestLevel(r.tank, r.level),
      problem: r.problem, cause: r.cause, recheck: r.recheck,
      actions: r.actions.filter(isText).slice(0, 5),
    }));
  if(!reports.length) throw new AiError('badanswer');
  return { inScope:true, reports };
}

/* The AI may raise the danger level, but never show less than the software measured. */
function safestLevel(tankId, level){
  const rank = { unknown:0, safe:1, warning:2, critical:3 };
  if(!(level in rank)) level = 'unknown';
  if(!liveTanks.has(tankId)) return tankId === 0 ? level : 'unknown';
  const measured = { ok:'safe', warn:'warning', crit:'critical' }[WaterQuality.worst(readingsByTank[tankId])];
  return rank[level] >= rank[measured] ? level : measured;
}

/* ---------------- answers shown on screen ---------------- */
/* entry: { id, ts, kind, question, status:'pending'|'ai'|'builtin'|'error'|'scope', reason, reports } */
let aiLog = aiLoad('log', []).map(e => e.status === 'pending'
  ? Object.assign(e, { status: e.reports.length ? 'builtin' : 'error', reason:'offline' }) : e);

function addEntry(entry){
  const full = Object.assign({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), ts: Date.now(), status:'pending', reports:[] }, entry);
  aiLog.unshift(full);
  aiLog.length = Math.min(aiLog.length, AI_SETTINGS.logSize);
  aiSave('log', aiLog);
  renderAiPanels();
  return full;
}
function updateEntry(entry, changes){
  Object.assign(entry, changes);
  aiSave('log', aiLog);
  renderAiPanels();
}

/* ---------------- questions and daily summary ---------------- */
let aiBusy = false;
async function askFarmQuestion(kind, label, task){
  if(aiBusy) return;
  if(aiLeft(kind) > 0 && aiSentLastMinute() >= AI_SETTINGS.perMinute - 1){
    showAiNotice('ai.err.minute');
    return;
  }
  showAiNotice('');
  aiBusy = true;
  const entry = addEntry({ kind, question: label });
  try{
    const answer = await askGemini(kind, task);
    updateEntry(entry, answer.inScope ? { status:'ai', reports: answer.reports } : { status:'scope' });
  }catch(e){
    // still useful without the AI: show the built-in steps for tanks in trouble
    const reports = tanks.filter(t => liveTanks.has(t.id) && currentProblems(t.id).length)
      .map(t => FishExpert.builtInReport(t.id, currentProblems(t.id)));
    updateEntry(entry, { status: reports.length ? 'builtin' : 'error', reason: e.reason || 'offline', reports });
  }finally{
    aiBusy = false;
    renderAiPanels();
  }
}

function askQuestion(question, label){
  askFarmQuestion('question', label || question,
    `The worker is looking at Tank ${selectedTankId}. Answer for that tank unless the question is about another tank or the whole farm. Also add a short report for any other tank that is CRITICAL.\nQuestion: """${question}"""`);
}
function askSummary(){
  askFarmQuestion('summary', null,
    'Write the daily summary: exactly one report per tank that has live readings. Say how the tank is doing, what changed, what to do next including feeding, and when to check again.');
}

/* ---------------- automatic reaction to problems ---------------- */
const problemSince = {};     // "tank:key:dir:sev" -> time first seen
let alertInFlight = false;

function dueProblems(tankId, now){
  const asked = aiLoad('asked', {});
  const problems = currentProblems(tankId);
  const seen = new Set(problems.map(p => `${tankId}:${p.key}:${p.dir}:${p.sev}`));
  Object.keys(problemSince).forEach(id => { if(id.startsWith(tankId + ':') && !seen.has(id)) delete problemSince[id]; });

  const due = problems.some(p => {
    const id = `${tankId}:${p.key}:${p.dir}`;
    const since = problemSince[`${id}:${p.sev}`] = problemSince[`${id}:${p.sev}`] || now;
    if(now - since < AI_SETTINGS.holdMs[p.sev]) return false;
    const last = asked[id];
    const worse = last && last.sev === 'warn' && p.sev === 'crit';
    return !last || worse || now - last.ts >= AI_SETTINGS.repeatMs;
  });
  return due ? problems : null;
}

function markAsked(found, ts){
  const asked = aiLoad('asked', {});
  found.forEach(({ tankId, problems }) => problems.forEach(p => {
    asked[`${tankId}:${p.key}:${p.dir}`] = { sev: p.sev, ts };
  }));
  aiSave('asked', asked);
}

async function watchTanks(){
  renderDashSuggestions();
  if(alertInFlight) return;
  const now = Date.now();
  const found = tanks.filter(t => liveTanks.has(t.id))
    .map(t => ({ tankId: t.id, problems: dueProblems(t.id, now) })).filter(x => x.problems);
  if(!found.length || (aiLeft('alert') > 0 && aiSentLastMinute() >= AI_SETTINGS.perMinute)) return;

  alertInFlight = true;
  markAsked(found, now);
  // built-in steps are on screen immediately; the AI's answer replaces them
  const builtIn = found.map(f => FishExpert.builtInReport(f.tankId, f.problems));
  const covers = {};
  found.forEach(f => { covers[f.tankId] = f.problems.map(p => `${p.key}:${p.dir}`); });
  const entry = addEntry({ kind:'alert', reports: builtIn, covers });
  try{
    const list = found.map(f => `Tank ${f.tankId}: ${f.problems.map(p => `${FishExpert.NAMES[p.key].en} too ${p.dir} (${p.value}, ${p.sev === 'crit' ? 'CRITICAL' : 'WARNING'})`).join('; ')}`).join('\n');
    const answer = await askGemini('alert',
      `The software detected these lasting problems:\n${list}\nReturn exactly one report for each tank listed here, and none for other tanks.`);
    // keep the built-in steps for any tank the AI left out
    const reports = builtIn.map(b => answer.reports.find(r => r.tank === b.tank) || b);
    updateEntry(entry, reports.some(r => r.cause) ? { status:'ai', reports } : { status:'builtin', reason:'badanswer' });
  }catch(e){
    const reason = e.reason || 'offline';
    updateEntry(entry, { status:'builtin', reason });
    // a temporary failure may be tried again sooner than a normal repeat
    if(['offline','slow','busy','badanswer'].includes(reason)) markAsked(found, now - AI_SETTINGS.repeatMs + AI_SETTINGS.retryAfterErrorMs);
  }finally{
    alertInFlight = false;
  }
}

/* ---------------- rendering ---------------- */
function escapeHtml(value){
  const d = document.createElement('div');
  d.textContent = value;
  return d.innerHTML;
}
function aiText(t){ return escapeHtml(currentLang === 'ar' ? t.ar : t.en); }
function aiTankName(id){
  return id === 0 ? txt('ai.wholeFarm') : (currentLang === 'ar' ? TANK_NAME_BY_ID_AR : TANK_NAME_BY_ID)[id];
}

function reportHtml(r, kind){
  const isAnswer = kind !== 'alert' && r.cause;
  return `<div class="ai-report ${r.level}">
    <div class="ai-report-head"><b>${aiTankName(r.tank)}</b><span class="ai-level ${r.level}">${txt('ai.level.' + r.level)}</span></div>
    <dl>
      <dt>${txt(isAnswer ? 'ai.answer' : 'ai.problem')}</dt><dd>${aiText(r.problem)}</dd>
      ${r.cause ? `<dt>${txt(isAnswer ? 'ai.reason' : 'ai.cause')}</dt><dd>${aiText(r.cause)}</dd>` : ''}
      ${r.actions.length ? `<dt>${txt('ai.actions')}</dt><dd><ol>${r.actions.map(a => `<li>${aiText(a)}</li>`).join('')}</ol></dd>` : ''}
      <dt>${txt('ai.recheck')}</dt><dd>${aiText(r.recheck)}</dd>
    </dl>
  </div>`;
}

function entryHtml(e){
  const time = new Date(e.ts).toLocaleString(currentLang === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' });
  const title = e.kind === 'question' ? escapeHtml(e.question) : txt(e.kind === 'alert' ? 'ai.kind.alert' : 'ai.kind.summary');
  const source = e.status === 'ai' ? txt('ai.source.ai') : e.reports.length ? txt('ai.source.builtin') : '';
  let note = '';
  if(e.status === 'pending') note = `<div class="ai-loading show"><span class="ai-spinner"></span> ${txt('ai.thinking')}</div>`;
  else if(e.status === 'scope') note = `<p class="ai-note">${txt('ai.outOfScope')}</p>`;
  else if(e.reason && e.status !== 'ai') note = `<p class="ai-note">${txt('ai.err.' + e.reason)}</p>`;
  return `<article class="card ai-entry">
    <div class="ai-entry-head"><h4>${title}</h4>${source ? `<span class="chip">${source}</span>` : ''}<span class="sugg-time">${time}</span></div>
    ${note}${e.reports.map(r => reportHtml(r, e.kind)).join('')}
  </article>`;
}

let aiNoticeKey = '';
function showAiNotice(key){
  aiNoticeKey = key;
  const el = document.getElementById('aiNotice');
  el.textContent = key ? txt(key) : '';
  el.hidden = !key;
}

/* Dashboard panel: tanks that have a problem right now, with the newest advice for each. */
let dashSuggestionsHtml = null;
function renderDashSuggestions(){
  const live = tanks.filter(t => liveTanks.has(t.id));
  const rows = live.filter(t => currentProblems(t.id).length).map(t => {
    const problems = currentProblems(t.id);
    const measured = FishExpert.builtInReport(t.id, problems);
    // use the AI's advice only if it is recent and was about every problem the tank has now
    const latest = aiLog.find(e => e.kind === 'alert' && e.covers && e.covers[t.id]);
    const stillFits = latest && Date.now() - latest.ts < AI_SETTINGS.repeatMs
      && problems.every(p => latest.covers[t.id].includes(`${p.key}:${p.dir}`));
    const advice = (stillFits && latest.reports.find(r => r.tank === t.id)) || measured;
    return `<div class="sugg-row"><span class="ai-level ${measured.level}">${txt('ai.level.' + measured.level)}</span>
      <div><p class="row-title">${aiTankName(t.id)}: ${aiText(measured.problem)}</p>
      ${advice.actions[0] ? `<p class="row-sub">${txt('ai.firstStep')}: ${aiText(advice.actions[0])}</p>` : ''}</div></div>`;
  });
  const html = rows.join('') || `<p class="row-sub">${txt(live.length ? 'ai.noProblems' : 'ai.noDevice')}</p>`;
  if(html === dashSuggestionsHtml) return;
  dashSuggestionsHtml = html;
  document.getElementById('dashSugg').innerHTML = html;
}

function renderAiPanels(){
  const count = kind => `${aiUsage()[kind]}/${AI_SETTINGS.dailyLimit[kind]}`;
  document.getElementById('aiUsage').textContent =
    `${txt('ai.usedToday')} ${txt('ai.use.alert')} ${count('alert')} · ${txt('ai.use.question')} ${count('question')} · ${txt('ai.use.summary')} ${count('summary')}`;
  document.getElementById('aiQuestion').placeholder = txt('ai.placeholder');
  document.getElementById('aiAskBtn').disabled = aiBusy;
  document.querySelectorAll('.ai-quick-chip').forEach(b => { b.disabled = aiBusy; });
  document.getElementById('aiSummaryBtn').disabled = aiBusy || aiLeft('summary') <= 0 || !liveTanks.size;
  document.getElementById('aiLog').innerHTML = aiLog.map(entryHtml).join('') || `<p class="ai-note">${txt('ai.empty')}</p>`;
  showAiNotice(aiNoticeKey);
  renderDashSuggestions();
}

/* ---------------- wiring ---------------- */
document.getElementById('aiAskBtn').addEventListener('click', () => {
  const box = document.getElementById('aiQuestion'), q = box.value.trim();
  if(!q || aiBusy) return;
  askQuestion(q.slice(0, 1000));
  if(aiBusy) box.value = '';
});
document.getElementById('aiQuestion').addEventListener('keydown', e => {
  if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); document.getElementById('aiAskBtn').click(); }
});
document.querySelectorAll('.ai-quick-chip').forEach(btn => btn.addEventListener('click', () => askQuestion(btn.dataset.prompt, btn.textContent.trim())));
document.getElementById('aiSummaryBtn').addEventListener('click', askSummary);

renderAiPanels();
setInterval(watchTanks, 1000);
