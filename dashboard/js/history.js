/* =========================================================================
   AquaYield — history: the readings this dashboard received, drawn as charts.

   There is no server yet, so readings are saved in this browser, and only while
   the dashboard is open. A gap in a line means no readings arrived.
   ========================================================================= */
const LOG = {
  keepMs: 24 * 60 * 60 * 1000,
  everyMs: 30 * 1000,      // one sample is enough while nothing changes
  gapMs: 90 * 1000,        // a longer silence is drawn as a gap
  minSpanMs: 5 * 60 * 1000,
};
const LOG_KEYS = Object.keys(WaterQuality.LIMITS);
const logName = tankId => `__aquayield_log_${tankId}__`;
const readingLog = {};     // tankId -> [[time, ...one value per LOG_KEYS]], oldest first
function logOf(tankId){
  if(!readingLog[tankId]){
    try{ readingLog[tankId] = JSON.parse(localStorage.getItem(logName(tankId))) || []; }catch(e){ readingLog[tankId] = []; }
  }
  return readingLog[tankId];
}
const fromSample = sample => Object.fromEntries(LOG_KEYS.map((key, i) => [key, sample[i + 1] ?? undefined]));

/* Saves a sample every 30 seconds, and at once when a reading really changes. */
function logReading(tankId, readings){
  const log = logOf(tankId), now = Date.now(), last = log[log.length - 1];
  if(last && now - last[0] < LOG.everyMs){
    const before = fromSample(last);
    const newLevel = LOG_KEYS.some(key => WaterQuality.severity(key, before) !== WaterQuality.severity(key, readings));
    const moved = now - last[0] >= 1000 && LOG_KEYS.some(key => Math.abs(before[key] - readings[key]) >= realMove(key));
    if(!newLevel && !moved) return;
  }
  log.push([now, ...LOG_KEYS.map(key => readings[key])]);
  while(log.length && now - log[0][0] > LOG.keepMs) log.shift();
  try{ localStorage.setItem(logName(tankId), JSON.stringify(log)); }catch(e){}
}

/* ---------------- history page ---------------- */
let historyRangeMs = 60 * 60 * 1000;
let pointedTime = null;    // the time under the finger or mouse, shown on every chart
let charts = [];           // what is drawn now: { key, points, x, y, el }

const CHART = { height:170, left:46, right:12, top:12, bottom:26 };

function historyPoints(tankId, now){
  const samples = logOf(tankId).filter(s => now - s[0] <= historyRangeMs).map(s => ({ ts: s[0], readings: fromSample(s) }));
  if(liveTanks.has(tankId)) samples.push({ ts: lastReadingAt[tankId], readings: readingsByTank[tankId] });
  return samples;
}

function drawChart(key, samples, from, to, width){
  const l = WaterQuality.LIMITS[key], unit = key === 'ammonia' ? 'mg/L' : l.unit;
  const points = samples.map(s => ({ ts: s.ts, v: WaterQuality.judged(key, s.readings) })).filter(p => p.v !== null);
  const p = params.find(x => x.key === key);
  const name = key === 'ammonia' ? txt('hist.toxicAmmonia') : T(p, 'name');
  if(!points.length) return { key, points, html: `<h3>${name}</h3><p class="empty-note">${txt('hist.noValue')}</p>` };

  const values = points.map(x => x.v), lowest = Math.min(...values), highest = Math.max(...values);
  const average = values.reduce((a, b) => a + b, 0) / values.length;
  let min = Math.min(lowest, l.safeMin), max = Math.max(highest, l.safeMax);
  const room = (max - min) * 0.12;
  min = Math.max(0, min - room); max = l.unit === '%' ? 100 : max + room;
  const right = width - CHART.right, bottom = CHART.height - CHART.bottom;
  const x = ts => CHART.left + (ts - from) / (to - from) * (right - CHART.left);
  const y = v => bottom - (v - min) / (max - min) * (bottom - CHART.top);

  // a new line starts after every gap; a lone sample is drawn as a dot
  const lines = [];
  points.forEach((pt, i) => {
    if(!i || pt.ts - points[i - 1].ts > LOG.gapMs) lines.push([]);
    lines[lines.length - 1].push(`${x(pt.ts).toFixed(1)},${y(pt.v).toFixed(1)}`);
  });
  const drawn = lines.map(line => line.length > 1 ? `<polyline class="chart-line" points="${line.join(' ')}"/>`
    : `<circle class="chart-dot" r="3" cx="${line[0].split(',')[0]}" cy="${line[0].split(',')[1]}"/>`).join('');

  // the scale shows the limits themselves, because those are the numbers that matter
  const labels = [];
  const limit = (v, cls) => {
    if(v === undefined || v < min || v > max) return '';
    const at = y(v), free = labels.every(other => Math.abs(other - at) > 14);
    if(free) labels.push(at);
    return `<line class="${cls}" x1="${CHART.left}" x2="${right}" y1="${at}" y2="${at}"/>${free ? `<text x="${CHART.left - 6}" y="${at + 4}" text-anchor="end">${v}</text>` : ''}`;
  };
  const limits = limit(l.safeMin, 'chart-safe-edge') + limit(l.safeMax, 'chart-safe-edge') + limit(l.critMin, 'chart-critical') + limit(l.critMax, 'chart-critical');
  const times = [[from, 'start'], [(from + to) / 2, 'middle'], [to, 'end']]
    .map(([ts, anchor]) => `<text x="${x(ts)}" y="${CHART.height - 6}" text-anchor="${anchor}">${clockTime(ts)}</text>`).join('');
  const show = v => `<bdi dir="ltr">${alertValue(key, v)}</bdi>`;
  const summary = `${name}. ${txt('hist.lowest')} ${alertValue(key, lowest)}, ${txt('hist.highest')} ${alertValue(key, highest)}. ${txt('dash.safe')} ${l.safeMin} – ${l.safeMax} ${unit}.`;
  return { key, points, x, y, html: `
    <div class="chart-head"><h3>${name}</h3><div class="chart-now"><b></b><span></span></div></div>
    <svg width="${width}" height="${CHART.height}" viewBox="0 0 ${width} ${CHART.height}" role="img" aria-label="${summary}">
      <rect class="chart-safe" x="${CHART.left}" width="${right - CHART.left}" y="${y(l.safeMax)}" height="${y(l.safeMin) - y(l.safeMax)}"/>
      ${limits}${times}${drawn}
      <g class="chart-pointer"><line y1="${CHART.top}" y2="${bottom}"/><circle r="5"/></g>
    </svg>
    <div class="chart-stats"><span>${txt('hist.lowest')} ${show(lowest)}</span><span>${txt('hist.average')} ${show(average)}</span><span>${txt('hist.highest')} ${show(highest)}</span></div>` };
}

/* The number at the top of each chart: the newest one, or the one at the pointed time. */
function showPointed(){
  charts.filter(c => c.points.length).forEach(c => {
    const nearest = pointedTime === null ? c.points[c.points.length - 1]
      : c.points.reduce((a, b) => Math.abs(b.ts - pointedTime) < Math.abs(a.ts - pointedTime) ? b : a);
    c.el.querySelector('.chart-now b').innerHTML = `<bdi dir="ltr">${alertValue(c.key, nearest.v)}</bdi>`;
    c.el.querySelector('.chart-now span').textContent = whenText(nearest.ts);
    const pointer = c.el.querySelector('.chart-pointer'), x = c.x(nearest.ts);
    pointer.classList.toggle('on', pointedTime !== null);
    pointer.querySelector('line').setAttribute('x1', x);
    pointer.querySelector('line').setAttribute('x2', x);
    pointer.querySelector('circle').setAttribute('cx', x);
    pointer.querySelector('circle').setAttribute('cy', c.y(nearest.v));
  });
}

function renderHistory(){
  if(typeof aiTankName !== 'function' || !document.getElementById('page-history').classList.contains('active')) return;
  const now = Date.now(), samples = historyPoints(selectedTankId, now), box = document.getElementById('histCharts');
  document.getElementById('histTank').textContent = aiTankName(selectedTankId);
  document.querySelectorAll('#histRange button').forEach(b => {
    const on = Number(b.dataset.hours) * 60 * 60 * 1000 === historyRangeMs;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on);
  });
  document.getElementById('histEmpty').hidden = samples.length > 0;
  document.getElementById('histKey').hidden = document.getElementById('histTable').hidden = !samples.length;
  if(!samples.length){ box.innerHTML = ''; charts = []; return; }

  if(box.children.length !== LOG_KEYS.length) box.innerHTML = LOG_KEYS.map(() => '<section class="card chart-card"><div></div></section>').join('');
  const to = now, from = Math.min(samples[0].ts, to - LOG.minSpanMs);
  charts = LOG_KEYS.map((key, i) => {
    const el = box.children[i].firstElementChild;
    const chart = drawChart(key, samples, from, to, Math.floor(el.clientWidth));
    el.innerHTML = chart.html;
    return Object.assign(chart, { el, from, to });
  });
  showPointed();
  renderHistoryTable(samples);
}

/* The same numbers as text, newest first, thinned out to at most 60 rows. */
function renderHistoryTable(samples){
  const table = document.getElementById('histTable');
  if(!table.open) return;
  const step = Math.ceil(samples.length / 60);
  const rows = samples.slice().reverse().filter((s, i) => i % step === 0);
  const cell = (key, readings) => {
    const v = WaterQuality.judged(key, readings);
    if(v === null) return '<td>--</td>';
    const sev = WaterQuality.severity(key, readings);
    return `<td class="${sev === 'ok' ? '' : sev}"><bdi dir="ltr">${key === 'ammonia' ? v.toFixed(3) : WaterQuality.format(key, v)}</bdi>${sev === 'ok' ? '' : ` (${txt(v < WaterQuality.LIMITS[key].safeMin ? 'level.low' : 'level.high')})`}</td>`;
  };
  document.getElementById('histRows').innerHTML = `<table><thead><tr><th>${txt('hist.time')}</th>${LOG_KEYS.map(key =>
    `<th>${key === 'ammonia' ? txt('hist.toxicAmmonia') : T(params.find(p => p.key === key), 'name')} <bdi dir="ltr">${WaterQuality.LIMITS[key].unit}</bdi></th>`).join('')}</tr></thead>
    <tbody>${rows.map(s => `<tr><th>${whenText(s.ts)}</th>${LOG_KEYS.map(key => cell(key, s.readings)).join('')}</tr>`).join('')}</tbody></table>`;
}

document.getElementById('histRange').addEventListener('click', e => {
  const hours = e.target.closest('button')?.dataset.hours;
  if(!hours) return;
  historyRangeMs = Number(hours) * 60 * 60 * 1000;
  renderHistory();
});
document.getElementById('histTable').addEventListener('toggle', renderHistory);
['pointermove', 'pointerdown'].forEach(type => document.getElementById('histCharts').addEventListener(type, e => {
  const svg = e.target.closest('svg');
  const chart = svg && charts.find(c => c.el.contains(svg));
  if(!chart) return;
  const box = svg.getBoundingClientRect(), left = CHART.left, right = box.width - CHART.right;
  const share = Math.max(0, Math.min(1, (e.clientX - box.left - left) / (right - left)));
  pointedTime = chart.from + share * (chart.to - chart.from);
  showPointed();
}));
document.getElementById('histCharts').addEventListener('pointerleave', () => { pointedTime = null; showPointed(); });
window.addEventListener('resize', renderHistory);
