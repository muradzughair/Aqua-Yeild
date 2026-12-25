/* =========================================================================
   AquaYield — alerts: every problem the dashboard saw, with its real times.

   checkAlerts() is called with each new reading. An alert starts when a reading
   leaves the safe range and ends when it is safe again. Alerts are kept in this
   browser, because there is no server yet.
   ========================================================================= */
const ALERTS_KEY = '__aquayield_alerts__';
const ALERTS_MAX = 100;
const ALERT_GAP_MS = 60 * 1000;   // after a longer silence nobody knows if a problem went on

/* { id, tank, key, dir:'low'|'high', sev, topSev, start, seen, end:null|time, cut, worst }
   sev/topSev: 'warning'|'critical', now and at its worst. seen: last reading that showed the problem.
   cut: the data stopped before the problem was over. worst: the reading furthest from safe. */
let alerts = [];
try{ alerts = JSON.parse(localStorage.getItem(ALERTS_KEY)) || []; }catch(e){}
let alertsChanged = false;
function saveAlerts(){
  if(!alertsChanged) return;
  alertsChanged = false;
  try{ localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts)); }catch(e){}
}
setInterval(saveAlerts, 2000);
window.addEventListener('pagehide', saveAlerts);

function alertValue(key, value){
  if(key === 'ammonia') return `${value.toFixed(3)} mg/L`;
  return `${WaterQuality.format(key, value)} ${WaterQuality.LIMITS[key].unit}`.trim();
}

function checkAlerts(tankId, readings){
  const now = Date.now();
  // every reading is checked: a pH or temperature change alone can make ammonia toxic
  Object.keys(WaterQuality.LIMITS).forEach(key => {
    const level = WaterQuality.severity(key, readings);
    if(level === null) return;
    const value = WaterQuality.judged(key, readings);
    const dir = level === 'ok' ? null : value < WaterQuality.LIMITS[key].safeMin ? 'low' : 'high';
    const sev = level === 'crit' ? 'critical' : 'warning';
    const name = `${FishExpert.NAMES[key].en} too ${dir}`;
    let open = null;
    alerts.filter(a => !a.end && a.tank === tankId && a.key === key).forEach(a => {
      if(now - a.seen > ALERT_GAP_MS) Object.assign(a, { end: a.seen, cut: true });
      else if(a.dir === dir) open = a;
      else{
        a.end = now;
        if(!dir) logEvent(`Resolved — ${FishExpert.NAMES[key].en} back to normal`, tankId);
      }
      alertsChanged = true;
    });
    if(!dir) return;
    alertsChanged = true;
    if(!open){
      alerts.unshift({ id: `${now}-${tankId}-${key}`, tank: tankId, key, dir, sev, topSev: sev, start: now, seen: now, end: null, worst: value });
      if(alerts.length > ALERTS_MAX) alerts.length = ALERTS_MAX;
      logEvent(`New ${sev} alert — ${name}: ${alertValue(key, value)}`, tankId);
      return;
    }
    if(open.sev !== sev) logEvent(`${name}: changed from ${open.sev} to ${sev} (${alertValue(key, value)})`, tankId);
    Object.assign(open, { sev, seen: now, worst: Math[dir === 'low' ? 'min' : 'max'](open.worst, value) });
    if(sev === 'critical') open.topSev = sev;
  });
}

/* ---------------- alerts page ---------------- */
function durationText(ms){
  const minutes = Math.round(ms / 60000), hours = Math.floor(minutes / 60);
  if(!minutes) return txt('time.short');
  const parts = [];
  if(hours) parts.push(`${hours} ${txt('time.h')}`);
  if(minutes % 60) parts.push(`${minutes % 60} ${txt('time.min')}`);
  return parts.join(' ');
}
/* "18:07", with the date when it was not today */
function whenText(ts){
  if(new Date(ts).toDateString() === new Date().toDateString()) return clockTime(ts);
  return new Date(ts).toLocaleString(currentLang === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit', hourCycle:'h23' });
}
function alertTimes(a){
  const length = durationText((a.end || a.seen) - a.start);
  const key = a.cut ? 'alerts.cut' : a.end ? 'alerts.lasted' : liveTanks.has(a.tank) ? 'alerts.soFar' : 'alerts.noData';
  return txt(key).replace('{start}', whenText(a.start)).replace('{end}', whenText(a.end || a.seen)).replace('{length}', length);
}
function alertTitle(a){
  const name = FishExpert.NAMES[a.key][currentLang === 'ar' ? 'ar' : 'en'];
  return `${aiTankName(a.tank)}: ${txt('alerts.' + a.dir).replace('{name}', name)}`;
}

/* One line that opens when pressed. Used by the Alerts and Reports pages. */
const openRows = new Set();   // ids of the open lines
function rowHtml({ id, cls, icon, title, lines, tags }, body){
  const isOpen = openRows.has(id);
  return `<article class="alert-item ${cls}">
    <button class="alert-head" data-row="${id}" aria-expanded="${isOpen}">
      <span class="row-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg></span>
      <span class="body"><span class="row-title">${title}</span>${lines.map(l => `<span class="row-sub">${l}</span>`).join('')}</span>
      ${tags ? `<span class="alert-tags">${tags}</span>` : ''}
      ${CHEVRON}
    </button>
    ${isOpen ? `<div class="alert-steps" data-steps="${id}">${body}</div>` : ''}
  </article>`;
}
const CHEVRON = '<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
/* Draws only real changes, and keeps the keyboard focus on the same line. */
function drawRows(box, html){
  if(box.drawn === html) return;
  const focused = box.contains(document.activeElement) && document.activeElement.dataset.row;
  box.innerHTML = box.drawn = html;
  if(focused) box.querySelector(`[data-row="${focused}"]`)?.focus({ preventScroll:true });
}
function alertRow(a, body){
  const sev = a.end ? a.topSev : a.sev;
  return rowHtml({
    id: a.id, cls: `${sev} ${a.end ? 'done' : ''}`, icon: a.cut ? TILE_ICONS.offline : a.end ? TILE_ICONS.safe : TILE_ICONS[sev],
    title: alertTitle(a),
    lines: [alertTimes(a), `${txt('alerts.worst.' + a.dir)}: <span dir="ltr">${alertValue(a.key, a.worst)}</span>`],
    tags: `<span class="ai-level ${sev}">${txt('ai.level.' + sev)}</span>${a.cut ? `<span class="ai-level">${txt('alerts.unknownEnd')}</span>` : ''}`,
  }, body);
}
/* An active alert shows the same steps as the main page; an old one shows the usual steps. */
function alertStepsHtml(a){
  if(!a.end && liveTanks.has(a.tank) && currentProblems(a.tank).length) return reportHtml(adviceNow(a.tank), 'alert');
  const usual = FishExpert.builtInReport(a.tank, [{ key: a.key, dir: a.dir, sev: a.topSev === 'critical' ? 'crit' : 'warn', value: alertValue(a.key, a.worst) }]);
  return `${a.end ? '' : `<p class="alert-offline">${txt('dash.offlineStep')}</p>`}
    <h3>${txt(a.end ? 'alerts.nextTime' : 'ai.actions')}</h3><ol>${usual.actions.map(s => `<li>${aiText(s)}</li>`).join('')}</ol>`;
}

/* Problems that go on now. A finished one moves to Reports. */
function renderAlertsPage(){
  const active = alerts.filter(a => !a.end);
  document.querySelectorAll('.nav-badge').forEach(b => { b.textContent = active.length; b.hidden = !active.length; });
  document.querySelector('.icon-btn .ping').hidden = !active.length;
  // ai-assistant.js draws the page again when it has loaded
  if(typeof adviceNow !== 'function' || !document.getElementById('page-alerts').classList.contains('active')) return;
  const box = document.getElementById('alertsList');
  drawRows(box, active.map(a => alertRow(a, '')).join('') || `<p class="empty-note">${txt('alerts.none')}</p>`);
  // the steps hold live numbers, so they are refreshed without redrawing the list
  box.querySelectorAll('[data-steps]').forEach(el => {
    const steps = alertStepsHtml(alerts.find(a => a.id === el.dataset.steps));
    if(el.shown !== steps) el.innerHTML = el.shown = steps;
  });
}

['alertsList', 'reportsList'].forEach(list => document.getElementById(list).addEventListener('click', e => {
  const id = e.target.closest('[data-row]')?.dataset.row;
  if(!id) return;
  if(!openRows.delete(id)) openRows.add(id);
  renderAlertsPage();
  renderReports();
}));
