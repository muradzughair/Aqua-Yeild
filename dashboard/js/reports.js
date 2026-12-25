/* =========================================================================
   AquaYield — reports: the log of finished alerts, daily summaries and old
   answers, newest first. Kept in this browser, because there is no server yet.
   ========================================================================= */
const REPORT_ICONS = {
  question:'<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z"/>',
  summary:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
};
let reportFilter = 'all';

/* An answer moves here when the worker clears it, or by itself the next day. */
function isFiled(entry){
  return entry.kind !== 'alert' && entry.status !== 'pending'
    && (entry.filed || new Date(entry.ts).toDateString() !== new Date().toDateString());
}
function filedReports(){
  return alerts.filter(a => a.end).map(a => ({ kind:'alert', ts: a.end, alert: a }))
    .concat(aiLog.filter(isFiled).map(e => ({ kind: e.kind, ts: e.ts, entry: e })))
    .sort((a, b) => b.ts - a.ts);
}
function reportRow({ kind, ts, alert, entry }){
  if(alert) return alertRow(alert, alertStepsHtml(alert));
  return rowHtml({ id: entry.id, cls:'log', icon: REPORT_ICONS[kind], title: entryTitle(entry), lines: [clockTime(ts)] }, entryBody(entry));
}
function dayTitle(ts){
  const day = new Date(ts).toDateString(), yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if(day === new Date().toDateString()) return txt('reports.today');
  if(day === yesterday.toDateString()) return txt('reports.yesterday');
  return new Date(ts).toLocaleDateString(currentLang === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
}

function renderReports(){
  // ai-assistant.js draws the page again when it has loaded
  if(typeof adviceNow !== 'function' || !document.getElementById('page-reports').classList.contains('active')) return;
  document.querySelectorAll('#reportSeg button').forEach(b => {
    b.classList.toggle('active', b.dataset.filter === reportFilter);
    b.setAttribute('aria-pressed', b.dataset.filter === reportFilter);
  });
  const all = filedReports(), days = [];
  document.getElementById('deleteBtn').hidden = !all.length;
  all.filter(r => reportFilter === 'all' || r.kind === reportFilter).forEach(r => {
    const title = dayTitle(r.ts);
    if(days.at(-1)?.title !== title) days.push({ title, rows:'' });
    days.at(-1).rows += reportRow(r);
  });
  drawRows(document.getElementById('reportsList'),
    days.map(d => `<h2 class="day-title">${d.title}</h2><div class="card">${d.rows}</div>`).join('')
    || `<p class="card empty-note">${txt('reports.none')}</p>`);
}

document.getElementById('reportSeg').addEventListener('click', e => {
  const filter = e.target.closest('button')?.dataset.filter;
  if(!filter) return;
  reportFilter = filter;
  renderReports();
});

const deleteBox = document.getElementById('deleteBox');
document.getElementById('deleteBtn').addEventListener('click', () => deleteBox.showModal());
document.getElementById('deleteNo').addEventListener('click', () => deleteBox.close());
document.getElementById('deleteYes').addEventListener('click', () => {
  deleteBox.close();
  alerts = alerts.filter(a => !a.end);
  alertsChanged = true;
  saveAlerts();
  aiLog = aiLog.filter(e => !isFiled(e));
  aiSave('log', aiLog);
  renderReports();
});
