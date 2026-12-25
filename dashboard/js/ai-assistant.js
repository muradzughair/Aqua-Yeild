/* =========================================================================
   AquaYield — AI assistant (Google Gemini).

   - Danger: a pop-up with the steps, on any page, when a critical reading lasts.
   - Alerts: built-in steps at once; the AI's report replaces them.
   - Tank advice: every 30 minutes for each tank, by the AI only when it is
     worth a request, otherwise by the built-in rules.
   - Questions: one short reply.
   - Keeps inside the free daily limit.

   The key is read from js/config.js (git-ignored). It is still visible to
   anyone who can open this page, so move the call to a small server before
   putting the dashboard online.

   Loaded after app.js and uses its data (tanks, readingsByTank, liveTanks…).
   ========================================================================= */
const AI_CONFIG = window.AQUAYIELD_AI_CONFIG || {};

const AI_SETTINGS = {
  dailyLimit: { alert:7, question:7, advice:5, summary:1 },   // free plan: 20 requests a day
  perMinute: 5,                                      // free plan; questions leave one spare for alerts
  holdMs: { crit:10 * 1000, warn:60 * 1000 },        // how long a problem must last
  repeatMs: 30 * 60 * 1000,                          // same problem, same tank
  retryAfterErrorMs: 5 * 60 * 1000,
  busyRetryMs: 5 * 1000,                             // a question is tried once more if Gemini is busy
  adviceEveryMs: 30 * 60 * 1000,
  adviceAiEveryMs: 2 * 60 * 60 * 1000,               // spreads the AI-written advice over the day
  deviceReplyMs: 2 * 1000,                           // how long the device has to confirm its readings
  timeoutMs: 90 * 1000,
  trendMs: 10 * 60 * 1000,
  logSize: 100,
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
  const empty = { day: quotaDay(), alert:0, question:0, advice:0, summary:0, sent:[] };
  return u && u.day === empty.day ? Object.assign(empty, u) : empty;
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
function currentProblems(tankId){ return problemsIn(readingsByTank[tankId] || {}); }
function problemsIn(readings){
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
  const moved = k => Math.abs(start.readings[k] - latest.readings[k]) >= realMove(k);   // only real moves are worth telling the AI
  const changes = Object.keys(FishExpert.NAMES)
    .filter(k => k !== 'ammonia' && moved(k))
    .map(k => `${FishExpert.NAMES[k].en} ${WaterQuality.format(k, start.readings[k])} -> ${WaterQuality.format(k, latest.readings[k])}`);
  if(moved('ammonia')){
    changes.push(`total ammonia ${start.readings.ammonia} -> ${latest.readings.ammonia}`);
  }
  const span = `in the last ${Math.min(minutes, AI_SETTINGS.trendMs / 60000)} min`;
  return changes.length ? `Changed ${span}: ${changes.join('; ')}` : `No real change ${span}.`;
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
  const isQuestion = kind === 'question';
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
        systemInstruction:{ parts:[{ text: FishExpert.systemPrompt(FARM_PROFILE, kind) }] },
        contents:[{ role:'user', parts:[{ text: `${farmContext()}\n\n# TASK\n${task}` }] }],
        generationConfig:{
          responseMimeType:'application/json',
          responseSchema: isQuestion ? FishExpert.ANSWER_SCHEMA : FishExpert.REPORTS_SCHEMA,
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
  return isQuestion ? readReply(data) : readReports(data);
}

function readJson(data){
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const text = parts.filter(p => !p.thought && p.text).map(p => p.text).join('');
  try{ return JSON.parse(text); }catch(e){ throw new AiError('badanswer'); }
}
function isText(t){ return !!t && typeof t.en === 'string' && typeof t.ar === 'string'; }

/* questions: one short reply */
function readReply(data){
  const reply = readJson(data);
  if(reply?.in_scope === false) return { inScope:false };
  if(!isText(reply?.answer) || !reply.answer.en.trim() || !reply.answer.ar.trim()) throw new AiError('badanswer');
  return { inScope:true, answer: reply.answer };
}

/* alerts, tank advice and the daily summary: one full report per tank */
function readReports(data){
  const answer = readJson(data);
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
  return reports;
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
/* entry: { id, ts, kind, question, status:'pending'|'ai'|'builtin'|'error'|'scope', reason,
            answer (questions), reports (everything else), filed: moved to Reports by the Clear button }
   Alert entries only hold the AI's steps for adviceNow(); alerts.js keeps the alerts themselves. */
let aiLog = aiLoad('log', [])
  .filter(e => e.kind !== 'question' || !e.reports.length)   // questions saved in the old report format
  .map(e => e.status === 'pending'
  ? Object.assign(e, { status: e.reports.length ? 'builtin' : 'error', reason:'offline' }) : e);

function addEntry(entry){
  const full = Object.assign({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), ts: Date.now(), status:'pending', reports:[] }, entry);
  aiLog = [full, ...aiLog.filter(e => e.kind !== 'alert' || Date.now() - e.ts < AI_SETTINGS.repeatMs)].slice(0, AI_SETTINGS.logSize);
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
/* Runs one request the worker asked for. Returns false if it could not start. */
async function runRequest(kind, entry, work){
  if(aiBusy) return false;
  if(aiLeft(kind) > 0 && aiSentLastMinute() >= AI_SETTINGS.perMinute - 1){
    showAiNotice('ai.err.minute');
    return false;
  }
  showAiNotice('');
  aiBusy = true;
  if(entry.id) updateEntry(entry, { status:'pending', reason:null });   // trying again
  else entry = addEntry(entry);
  try{
    updateEntry(entry, await work());
  }catch(e){
    updateEntry(entry, { status:'error', reason: e.reason || 'offline' });
  }finally{
    aiBusy = false;
    renderAiPanels();
  }
  return true;
}

function askQuestion(question, oldEntry){
  const task = `Answer the worker's question. If it names no tank, answer for the whole farm and name a tank only where its answer is different. "This tank" means Tank ${selectedTankId}.\nQuestion: """${question}"""`;
  return runRequest('question', oldEntry || { kind:'question', question }, async () => {
    let reply;
    try{
      reply = await askGemini('question', task);
    }catch(e){
      if(e.reason !== 'busy' || aiLeft('question') <= 0) throw e;
      await new Promise(done => setTimeout(done, AI_SETTINGS.busyRetryMs));
      reply = await askGemini('question', task);
    }
    return reply.inScope ? { status:'ai', answer: reply.answer } : { status:'scope' };
  });
}

function askSummary(){
  runRequest('summary', { kind:'summary' }, async () => {
    try{
      return { status:'ai', reports: await askGemini('summary',
        'Write the daily summary: exactly one report per tank that has live readings. Say how the tank is doing, what changed, what to do next including feeding, and when to check again.') };
    }catch(e){
      return { status:'builtin', reason: e.reason || 'offline', reports: builtInAdviceFor([...liveTanks]) };
    }
  });
}

/* ---------------- automatic reaction to problems ---------------- */
const problemSince = {};     // "tank:key:dir:sev" -> time first seen
let alertInFlight = false;

function trackProblems(tankId, now){
  const seen = currentProblems(tankId).map(p => `${tankId}:${p.key}:${p.dir}:${p.sev}`);
  Object.keys(problemSince).forEach(id => { if(id.startsWith(tankId + ':') && !seen.includes(id)) delete problemSince[id]; });
  seen.forEach(id => { problemSince[id] = problemSince[id] || now; });
}
function hasLasted(tankId, p, now){
  return now - problemSince[`${tankId}:${p.key}:${p.dir}:${p.sev}`] >= AI_SETTINGS.holdMs[p.sev];
}

function dueProblems(tankId, now){
  const asked = aiLoad('asked', {});
  const problems = currentProblems(tankId);
  const due = problems.some(p => {
    if(!hasLasted(tankId, p, now)) return false;
    const last = asked[`${tankId}:${p.key}:${p.dir}`];
    const worse = last && last.sev === 'warn' && p.sev === 'crit';
    // a warning that simply goes on is covered by the 30-minute advice; danger is reported again
    const back = p.sev === 'crit' || problemSince[`${tankId}:${p.key}:${p.dir}:${p.sev}`] > last?.ts;
    return !last || worse || (back && now - last.ts >= AI_SETTINGS.repeatMs);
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

async function reportProblems(now){
  if(alertInFlight) return;
  const found = tanks.filter(t => liveTanks.has(t.id))
    .map(t => ({ tankId: t.id, problems: dueProblems(t.id, now) })).filter(x => x.problems);
  if(!found.length || (aiLeft('alert') > 0 && aiSentLastMinute() >= AI_SETTINGS.perMinute)) return;

  alertInFlight = true;
  markAsked(found, now);
  // built-in steps are on screen immediately; the AI's answer replaces them
  const builtIn = found.map(f => FishExpert.builtInReport(f.tankId, f.problems));
  const covers = {};
  found.forEach(f => { covers[f.tankId] = f.problems.map(p => `${p.key}:${p.dir}:${p.sev}`); });
  const entry = addEntry({ kind:'alert', reports: builtIn, covers });
  try{
    const list = found.map(f => `Tank ${f.tankId}: ${f.problems.map(p => `${FishExpert.NAMES[p.key].en} too ${p.dir} (${p.value}, ${p.sev === 'crit' ? 'CRITICAL' : 'WARNING'})`).join('; ')}`).join('\n');
    const fromAi = await askGemini('alert',
      `The software detected these lasting problems:\n${list}\nReturn exactly one report for each tank listed here, and none for other tanks.`);
    // keep the built-in steps for any tank the AI left out
    const reports = builtIn.map(b => fromAi.find(r => r.tank === b.tank) || b);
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

/* The newest advice for the problems a tank has now: the AI's if it is recent and
   was about all of them (at this level or worse), otherwise the built-in steps. */
function regularAiAdvice(tankId, problems){
  const a = tankAdvice, before = a?.aiReadings?.[tankId];
  if(a?.status !== 'ai' || !before || !problems.length || Date.now() - a.ts > 2 * AI_SETTINGS.adviceEveryMs) return null;
  const known = problemsIn(before);
  if(!problems.every(p => known.some(k => k.key === p.key && k.dir === p.dir && k.sev === p.sev))) return null;
  return a.reports.find(r => r.tank === tankId && r.cause) || null;
}
function adviceNow(tankId){
  const problems = currentProblems(tankId);
  const measured = FishExpert.builtInReport(tankId, problems);
  const latest = aiLog.find(e => e.kind === 'alert' && e.covers && e.covers[tankId]);
  const fits = latest && Date.now() - latest.ts < AI_SETTINGS.repeatMs && problems.every(p =>
    latest.covers[tankId].some(c => c === `${p.key}:${p.dir}:${p.sev}` || c === `${p.key}:${p.dir}:crit`));
  const advice = (fits && latest.reports.find(r => r.tank === tankId)) || regularAiAdvice(tankId, problems) || measured;
  // the numbers and the level always come from the live readings
  return Object.assign({}, advice, { problem: measured.problem, level: measured.level });
}

/* ---------------- danger pop-up (every page) ---------------- */
const dangers = {};   // tankId -> { keys, ts, seen, report, cleared }
function updateDangers(now){
  tanks.filter(t => liveTanks.has(t.id)).forEach(({ id }) => {
    const critical = currentProblems(id).filter(p => p.sev === 'crit');
    const keys = critical.filter(p => hasLasted(id, p, now)).map(p => `${p.key}:${p.dir}`);
    const d = dangers[id];
    if(keys.length && (!d || keys.some(k => !d.keys.includes(k)) || (d.seen && now - d.ts >= AI_SETTINGS.repeatMs))){
      dangers[id] = { keys: [...new Set([...(d ? d.keys : []), ...keys])], ts: now, seen: false };
    }else if(d && d.seen && !critical.length){
      delete dangers[id];   // over: the next danger shows again
    }
    const open = dangers[id];
    if(!open || open.seen) return;
    open.cleared = !critical.length;
    if(critical.length) open.report = adviceNow(id);
  });
  renderDanger();
}
let dangerHtml = '';
function renderDanger(){
  const open = Object.values(dangers).filter(d => !d.seen);
  const html = open.map(d => (d.cleared ? `<p class="danger-cleared">${txt('ai.dangerCleared')}</p>` : '') + reportHtml(d.report, 'alert')).join('');
  if(html === dangerHtml) return;
  dangerHtml = html;
  document.getElementById('dangerBody').innerHTML = html;
  if(html) document.querySelectorAll('dialog[open]').forEach(d => d.close());   // an open menu would cover the danger box
  document.getElementById('dangerBox').hidden = !html;
}

/* ---------------- advice for every tank, every 30 minutes ---------------- */
/* { ts, status:'pending'|'ai'|'builtin', reason, reports, aiTs, aiReadings } */
let tankAdvice = aiLoad('advice', null);
if(tankAdvice?.status === 'pending') Object.assign(tankAdvice, { status:'builtin', reason:'offline' });
let adviceInFlight = false, adviceNotBefore = 0;

function builtInAdviceFor(tankIds){
  return tankIds.slice().sort().map(id => FishExpert.builtInAdvice(id, currentProblems(id), FARM_PROFILE));
}
/* A new level, or a move of a quarter of the safe range, is worth an AI request. */
function changedEnough(before, after){
  return Object.keys(WaterQuality.LIMITS).some(key => {
    const l = WaterQuality.LIMITS[key], a = WaterQuality.judged(key, before), b = WaterQuality.judged(key, after);
    return WaterQuality.severity(key, before) !== WaterQuality.severity(key, after)
      || (a !== null && b !== null && Math.abs(a - b) >= (l.safeMax - l.safeMin) / 4);
  });
}
function adviceDeservesAi(tankIds, now){
  if(aiLeft('advice') <= 0 || aiSentLastMinute() >= AI_SETTINGS.perMinute - 1) return false;
  const last = tankAdvice;
  if(!last || !last.aiTs) return true;
  return now - last.aiTs >= AI_SETTINGS.adviceAiEveryMs
    && tankIds.some(id => !last.aiReadings[id] || changedEnough(last.aiReadings[id], readingsByTank[id]));
}
function setAdvice(changes){
  tankAdvice = Object.assign({}, tankAdvice, changes);
  aiSave('advice', tankAdvice);
  renderAiPanels();
}

async function adviseTanks(now){
  if(adviceInFlight || !liveTanks.size || now < adviceNotBefore) return;
  if(tankAdvice && now - tankAdvice.ts < AI_SETTINGS.adviceEveryMs) return;
  adviceInFlight = true;
  try{
    // never advise on old numbers: the device must send its readings again first
    AquaLink.send({ type:'requestState' });
    await new Promise(done => setTimeout(done, AI_SETTINGS.deviceReplyMs));
    const ids = tanks.map(t => t.id).filter(id => lastReadingAt[id] >= now);
    if(!ids.length){ adviceNotBefore = now + 60 * 1000; return; }

    const builtIn = builtInAdviceFor(ids), useAi = adviceDeservesAi(ids, now);
    setAdvice({ ts: now, status: useAi ? 'pending' : 'builtin', reason: null, reports: builtIn });
    if(!useAi) return;
    setAdvice({ aiTs: now, aiReadings: Object.fromEntries(ids.map(id => [id, readingsByTank[id]])) });
    try{
      const fromAi = await askGemini('advice',
        `Write the regular 30-minute advice: exactly one report for each of these tanks: ${ids.join(', ')}. Say plainly if a tank is fine. Give 1 to 3 actions, including feeding. Feeding happens only at the planned meals, so never suggest an extra meal.`);
      const reports = builtIn.map(b => fromAi.find(r => r.tank === b.tank) || b);
      setAdvice(reports.some(r => r.cause) ? { status:'ai', reports } : { status:'builtin', reason:'badanswer' });
    }catch(e){
      setAdvice({ status:'builtin', reason: e.reason || 'offline' });
    }
  }finally{
    adviceInFlight = false;
  }
}

function watchTanks(){
  const now = Date.now();
  liveTanks.forEach(id => trackProblems(id, now));
  updateDangers(now);
  renderTankOverview();
  reportProblems(now);
  adviseTanks(now);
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

/* Only the AI gives a cause, so a cause also means the AI wrote the report. */
function reportBody(r, kind){
  return `<p class="report-problem">${aiText(r.problem)}</p>
    ${r.cause ? `<p class="report-cause"><b>${txt(kind === 'alert' ? 'ai.cause' : 'ai.reason')}:</b> ${aiText(r.cause)}</p>` : ''}
    ${r.actions.length ? `<ol class="report-steps">${r.actions.map(a => `<li>${aiText(a)}</li>`).join('')}</ol>` : ''}
    <p class="report-recheck">${r.cause ? `<b>${txt('ai.recheck')}:</b> ` : ''}${aiText(r.recheck)}</p>`;
}
function aiMark(r){ return r.cause ? `<span class="chip">${txt('ai.source.ai')}</span>` : ''; }
function reportHead(r){
  return `<div class="ai-report-head"><b>${aiTankName(r.tank)}</b><span class="ai-level ${r.level}">${txt('ai.level.' + r.level)}</span>${aiMark(r)}</div>`;
}
function reportHtml(r, kind){ return `<div class="ai-report ${r.level}">${reportHead(r)}${reportBody(r, kind)}</div>`; }

function entryTitle(e){ return e.kind === 'question' ? escapeHtml(e.question) : txt('ai.kind.summary'); }
function entryBody(e){
  let note = '';
  if(e.status === 'pending') note = `<div class="ai-loading"><span class="ai-spinner"></span> ${txt('ai.thinking')}</div>`;
  else if(e.status === 'scope') note = `<p class="ai-note">${txt('ai.outOfScope')}</p>`;
  else if(e.reason && e.status !== 'ai') note = `<p class="ai-note">${txt('ai.err.' + e.reason)}</p>`;
  return note + (e.answer ? `<p class="ai-reply">${aiText(e.answer)}</p>` : '') + (e.reports.length ? `<div class="report-grid">${e.reports.map(r => reportHtml(r, e.kind)).join('')}</div>` : '');
}
function entryHtml(e){
  const retry = e.kind === 'question' && e.status === 'error'
    ? `<button class="btn-secondary ai-retry" data-retry="${e.id}"${aiBusy ? ' disabled' : ''}>${txt('ai.retry')}</button>` : '';
  return `<article class="card ai-entry"><div class="ai-entry-head"><h3>${entryTitle(e)}</h3><span class="entry-time">${clockTime(e.ts)}</span></div>${entryBody(e)}${retry}</article>`;
}

/* Advice for each tank: problems are open, a safe tank is one line that opens when pressed.
   Each tank keeps its own element, so an open line stays open. */
const adviceCards = tanks.map(t => {
  const el = document.createElement('div');
  document.getElementById('aiAdvice').append(el);
  return { id: t.id, el, html: null };
});
function adviceCardHtml(t){
  const line = more => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TILE_ICONS[t.level]}</svg>
    <b>${aiTankName(t.id)}</b><span>${t.problem}${more}</span>`;
  if(t.level === 'offline') return `<div class="advice-line">${line(' ' + t.step)}</div>`;
  if(t.level !== 'safe'){
    const r = adviceNow(t.id);
    return reportHead(r) + reportBody(r, 'alert');
  }
  const r = tankAdvice?.reports.find(x => x.tank === t.id && x.level === 'safe') || FishExpert.builtInAdvice(t.id, [], FARM_PROFILE);
  return `<details><summary class="advice-line">${line('')}${aiMark(r)}${CHEVRON}</summary><div class="advice-more">${reportBody(r, 'advice')}</div></details>`;
}
function renderAdvice(summaries){
  const box = document.getElementById('aiAdvice');
  summaries.forEach((t, i) => {
    const card = adviceCards.find(c => c.id === t.id), html = adviceCardHtml(t);
    card.el.className = `card advice-card ${t.level}`;
    card.el.style.order = i;
    if(html === card.html) return;
    const wasOpen = card.el.querySelector('details')?.open, hadFocus = card.el.contains(document.activeElement);
    card.el.innerHTML = card.html = html;
    const details = card.el.querySelector('details');
    if(details && wasOpen) details.open = true;
    if(hadFocus) card.el.querySelector('summary')?.focus({ preventScroll:true });
  });
  const a = tankAdvice;
  document.getElementById('aiAdviceNote').textContent = !a || !liveTanks.size ? ''
    : a.status === 'pending' ? txt('ai.thinking') : txt('ai.nextAdvice').replace('{next}', clockTime(a.ts + AI_SETTINGS.adviceEveryMs));
}

let aiNoticeKey = '';
function showAiNotice(key){
  aiNoticeKey = key;
  const el = document.getElementById('aiNotice');
  el.textContent = key ? txt(key) : '';
  el.hidden = !key;
}

/* ---------------- main page: all tanks, problems first ---------------- */
const TILE_ICONS = {
  safe:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  warning:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  critical:'<path d="M8 2.5h8L21.5 8v8L16 21.5H8L2.5 16V8Z"/><path d="M12 7.5v5M12 16.5h.01"/>',
  offline:'<path d="M3 3l18 18M8.5 16a4.5 4.5 0 0 1 7 0M5 12.6a9 9 0 0 1 4.6-2.7M14.5 10a9 9 0 0 1 4.5 2.6M12 20h.01"/>',
};
function tankSummary(id){
  const problems = FishExpert.byUrgency(currentProblems(id));
  const wasCritical = problems[0]?.sev === 'crit';
  if(!liveTanks.has(id)){
    const last = lastSeen(id);
    const since = last === undefined ? txt('dash.noDataYet') : txt('dash.noDataSince').replace('{time}', whenText(last));
    return { id, level:'offline', rank: wasCritical ? 0 : 2, step: txt('dash.offlineStep'),
      problem: since + (wasCritical ? ' ' + txt('dash.lastWasCritical') : '') };
  }
  if(!problems.length) return { id, level:'safe', rank:3, problem: txt('dash.allSafe') };
  const advice = adviceNow(id), others = problems.length - 1;
  return { id, level: advice.level, rank: wasCritical ? 0 : 1,
    problem: aiText(FishExpert.builtInReport(id, [problems[0]]).problem).replace(/(?<=\d) (?=\S+\))/, '\u00a0'),   // keep "3.1 mg/L" on one line
    more: others ? txt('dash.moreProblems').replace('{n}', others) : '',
    step: advice.actions[0] && aiText(advice.actions[0]) };
}

/* Each tank keeps its own button, so a click or the keyboard focus survives a redraw. */
const tankTiles = tanks.map(t => {
  const el = document.createElement('button');
  el.dataset.tank = t.id;
  document.getElementById('tankTiles').append(el);
  return { id: t.id, el, html: null };
});
let tankAdviceHtml = null;
function renderTankOverview(){
  const box = document.getElementById('tankTiles');
  const sorted = tankTiles.map(tile => Object.assign(tile, { now: tankSummary(tile.id) }))
    .sort((a, b) => a.now.rank - b.now.rank || a.id - b.id);
  sorted.forEach(tile => {
    const t = tile.now;
    tile.el.className = `card tank-tile ${t.level}`;
    tile.el.setAttribute('aria-pressed', t.id === selectedTankId);
    const html = `<span class="tile-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TILE_ICONS[t.level]}</svg>
        <b>${aiTankName(t.id)}</b><span class="ai-level ${t.level}">${txt(t.level === 'offline' ? 'topbar.offline' : 'ai.level.' + t.level)}</span></span>
      <span class="tile-problem">${t.problem}</span>
      ${t.more ? `<span class="tile-more">${t.more}</span>` : ''}
      ${t.step ? `<span class="tile-step"><b>${txt('ai.firstStep')}:</b> ${t.step}</span>` : ''}`;
    if(html !== tile.html) tile.el.innerHTML = tile.html = html;
  });
  if(sorted.some((tile, i) => box.children[i] !== tile.el)){
    const focused = document.activeElement;
    box.append(...sorted.map(tile => tile.el));
    if(box.contains(focused)) focused.focus({ preventScroll:true });
  }

  renderAdvice(sorted.map(tile => tile.now));

  // all the steps for the chosen tank, or the regular advice when it is fine
  const live = liveTanks.has(selectedTankId), inTrouble = live && currentProblems(selectedTankId).length > 0;
  const regular = live && tankAdvice?.reports.find(r => r.tank === selectedTankId && r.level === 'safe');
  const advice = inTrouble ? reportHtml(adviceNow(selectedTankId), 'alert') : regular ? reportHtml(regular, 'advice') : '';
  if(advice === tankAdviceHtml) return;
  tankAdviceHtml = advice;
  document.getElementById('tankAdvice').innerHTML = advice;
  document.getElementById('tankAdvicePanel').hidden = !advice;
}

function renderAiPanels(){
  document.getElementById('aiUsage').textContent = txt('ai.left').replace('{n}', aiLeft('question')) + (aiLeft('summary') ? '' : ' ' + txt('ai.summaryUsed'));
  document.getElementById('aiQuestion').placeholder = txt('ai.placeholder');
  document.getElementById('aiAskBtn').disabled = aiBusy;
  document.getElementById('aiSummaryBtn').disabled = aiBusy || aiLeft('summary') <= 0 || !liveTanks.size;
  const fresh = aiLog.filter(e => e.kind !== 'alert' && !isFiled(e));
  const answers = fresh.map(entryHtml).join('') || `<p class="card empty-note">${txt('ai.empty')}</p>`, box = document.getElementById('aiLog');
  if(box.drawn !== answers) box.innerHTML = box.drawn = answers;
  document.getElementById('aiClearBtn').hidden = !fresh.some(e => e.status !== 'pending');
  showAiNotice(aiNoticeKey);
  renderDanger();
  renderTankOverview();
  renderReports();
}

/* ---------------- wiring ---------------- */
document.getElementById('tankTiles').addEventListener('click', e => {
  const tile = e.target.closest('[data-tank]');
  if(!tile) return;
  switchSelectedTank(Number(tile.dataset.tank));
  // on a phone the readings are below the screen
  if(matchMedia('(max-width: 760px)').matches){
    document.getElementById('readingsHead').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
});
document.getElementById('aiAskBtn').addEventListener('click', () => {
  const box = document.getElementById('aiQuestion'), q = box.value.trim();
  if(!q || aiBusy) return;
  askQuestion(q.slice(0, 1000));
  if(aiBusy) box.value = '';
});
document.getElementById('aiQuestion').addEventListener('keydown', e => {
  if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); document.getElementById('aiAskBtn').click(); }
});
document.getElementById('aiLog').addEventListener('click', e => {
  const button = e.target.closest('[data-retry]');
  const entry = button && aiLog.find(x => x.id === button.dataset.retry);
  if(entry) askQuestion(entry.question, entry);
});
/* Clearing deletes nothing: the answers move to Reports. */
document.getElementById('aiClearBtn').addEventListener('click', () => {
  aiLog.filter(e => e.kind !== 'alert' && e.status !== 'pending').forEach(e => { e.filed = true; });
  aiSave('log', aiLog);
  renderAiPanels();
  document.getElementById('aiQuestion').focus({ preventScroll:true });   // the pressed button is gone
});
document.getElementById('dangerOk').addEventListener('click', () => {
  Object.values(dangers).forEach(d => { d.seen = true; });
  renderDanger();
});
document.getElementById('aiSummaryBtn').addEventListener('click', askSummary);

renderAiPanels();
showPage();
setInterval(watchTanks, 1000);
