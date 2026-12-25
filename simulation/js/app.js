
/* =========================================================================
   AQUALINK — real-time bridge between this 3D simulation (File 1) and the
   AquaYield dashboard (File 2).

   Strategy: BroadcastChannel is used as the primary transport because it is
   instant, needs no server/socket infrastructure, and is supported by every
   modern browser. A localStorage 'storage'-event relay is layered on top as
   an automatic fallback for browsers/contexts where BroadcastChannel isn't
   available. Both mechanisms only work when the two pages share the same
   origin — e.g. serve this folder with `python3 -m http.server` and open
   both pages as http://localhost:8000/... in two tabs. Opening the raw
   files directly via file:// gives each document an isolated storage
   partition in Chromium, so nothing will sync in that case.
   ========================================================================= */
const AquaLink = (() => {
  const CHANNEL = 'aquayield-sync-v1';
  const LS_KEY   = '__aquayield_sync_msg__';
  let bc = null;
  try { bc = new BroadcastChannel(CHANNEL); } catch(e) { bc = null; }
  const listeners = [];
  function onMessage(fn){ listeners.push(fn); }
  function dispatch(msg){ listeners.forEach(fn => { try{ fn(msg); }catch(e){ console.error(e); } }); }
  if(bc){ bc.onmessage = (e) => dispatch(e.data); }
  window.addEventListener('storage', (e) => {
    if(e.key !== LS_KEY || !e.newValue) return;
    try{ dispatch(JSON.parse(e.newValue)); }catch(err){}
  });
  function send(msg){
    const payload = Object.assign({ _t: Date.now(), _r: Math.random() }, msg);
    if(bc){ try{ bc.postMessage(payload); }catch(e){} }
    try{ localStorage.setItem(LS_KEY, JSON.stringify(payload)); }catch(e){}
  }
  return { send, onMessage };
})();

/* ---------- shared tank + parameter model ---------- */
/* Safe ranges come from shared/water-quality.js, the same file the dashboard uses. */
/* Slider ranges cover what each sensor could really report in a fish tank, with
   room on both sides of the critical limits so every alert can be tested.
   noise: how far a reading may wander around the slider value, like a real sensor. */
const SLIDER_DEFS = [
  { key:'do',         label:'Dissolved Oxygen', min:0,  max:12,  step:0.1,   noise:0.12 },
  { key:'ph',         label:'pH',               min:6,  max:9.5, step:0.1,   noise:0.06 },
  { key:'temp',       label:'Temperature',      min:16, max:38,  step:0.1,   noise:0.12 },
  { key:'ammonia',    label:'Total Ammonia',    min:0,  max:2,   step:0.01,  noise:0.012 },
  { key:'turb',       label:'Turbidity',        min:0,  max:35,  step:0.5,   noise:0.4 },
  { key:'salinity',   label:'Salinity',         min:30, max:50,  step:0.1,   noise:0.12 },
  { key:'waterlevel', label:'Water Level',      min:0,  max:100, step:1,     noise:0.7 },
];
const TANKS = [
  { id:1, name:'Tank 1', x:-11, params:{ do:6.0, ph:7.9, temp:28.4, ammonia:0.15, turb:12, salinity:40.5, waterlevel:92 } },
  { id:2, name:'Tank 2', x:0,   params:{ do:5.4, ph:7.8, temp:31.2, ammonia:0.30, turb:10, salinity:41,   waterlevel:88 } },
  { id:3, name:'Tank 3', x:11,  params:{ do:6.1, ph:8.0, temp:27.5, ammonia:0.10, turb:8,  salinity:40.5, waterlevel:95 } },
];
let activeTank = 0;

/* params = what the sliders say; reading = what the sensors report, which wanders
   slightly around it. */
const startReading = t => { t.drift = {}; t.reading = Object.assign({}, t.params); };
TANKS.forEach(startReading);

function takeReading(t){
  const reading = Object.assign({}, t.params);
  const levels = r => SLIDER_DEFS.map(d => WaterQuality.severity(d.key, r)).join();
  const wanted = levels(t.params);
  SLIDER_DEFS.forEach(({ key, min, max, noise }) => {
    // each reading stays close to the one before it and is pulled back to the slider value
    t.drift[key] = (t.drift[key] || 0) * 0.7 + (Math.random() * 2 - 1) * noise * 0.7;
    const value = Math.max(min, Math.min(max, t.params[key] + t.drift[key]));
    reading[key] = Number(value.toFixed(WaterQuality.LIMITS[key].decimals));
    // only the sliders may cross a limit, so noise never starts or ends an alert
    if(levels(reading) !== wanted) reading[key] = t.params[key];
  });
  t.reading = reading;
}

function tankHealth(t){
  const worst = WaterQuality.worst(t.params);
  return worst === 'ok' ? 'good' : worst;
}

/* =========================================================================
   3D VIEW — kept simple on purpose: its job is to show which tank is being
   simulated and what its sensors read, not to be a realistic scene.
   ========================================================================= */
const color = hex => new THREE.Color(hex).convertSRGBToLinear();   // so colours look on screen as written here
const HEALTH_COLOR = { good:0x1a9c72, warn:0xd68910, crit:0xe04338 };
const TANK_R = 4.4, WALL_H = 2.2, WATER_MAX_H = 2.0, FLOOR_Y = -2.2;   // the rim is at y = 0

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe9f0f2);   // background and fog are used exactly as written
scene.fog = new THREE.Fog(0xe9f0f2, 22, 42);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias:true });
renderer.outputEncoding = THREE.sRGBEncoding;
document.getElementById('scene').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c8cc, 0.95));
const sun = new THREE.DirectionalLight(0xffffff, 0.5);
sun.position.set(4, 9, 6);
scene.add(sun);

const mat = (hex, roughness = 0.6, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: color(hex), roughness, metalness: 0 }, extra));
function addMesh(parent, geometry, material, x = 0, y = 0, z = 0){
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

const ground = addMesh(scene, new THREE.PlaneGeometry(160, 160), new THREE.MeshBasicMaterial({ color: color(0xdbe5e8) }), 0, FLOOR_Y - 0.06, 0);
ground.rotation.x = -Math.PI/2;

// ---------- tanks ----------
/* A see-through wall, so the water level and the probes are visible from the side. */
const shared = {
  wall: new THREE.CylinderGeometry(TANK_R, TANK_R, WALL_H, 72, 1, true),
  rim: new THREE.TorusGeometry(TANK_R, 0.08, 10, 72),
  floor: new THREE.CircleGeometry(TANK_R, 72),
  waterSide: new THREE.CylinderGeometry(TANK_R - 0.06, TANK_R - 0.06, 1, 72, 1, true).translate(0, 0.5, 0),
  hit: new THREE.CylinderGeometry(TANK_R, TANK_R, WALL_H, 24),
  wallMat: mat(0xcfdde1, 0.4, { transparent:true, opacity:0.32, side:THREE.DoubleSide, depthWrite:false }),
  rimMat: mat(0xffffff, 0.45),
  floorMat: mat(0xb9ccd1, 0.9),
  hitMat: new THREE.MeshBasicMaterial({ visible:false }),
};
function buildTank(t){
  const g = new THREE.Group();
  g.position.x = t.x;
  scene.add(g);
  addMesh(g, shared.floor, shared.floorMat, 0, FLOOR_Y, 0).rotation.x = -Math.PI/2;
  addMesh(g, shared.wall, shared.wallMat, 0, FLOOR_Y + WALL_H/2, 0).renderOrder = 3;
  addMesh(g, shared.rim, shared.rimMat).rotation.x = Math.PI/2;
  const sideMat = mat(0xffffff, 0.3, { transparent:true, depthWrite:false });
  const topMat = mat(0xffffff, 0.12, { transparent:true, depthWrite:false });
  const side = addMesh(g, shared.waterSide, sideMat, 0, FLOOR_Y, 0);
  const top = addMesh(g, new THREE.RingGeometry(0.01, TANK_R - 0.06, 56, 12).rotateX(-Math.PI/2), topMat);
  side.renderOrder = 1;
  top.renderOrder = 2;
  const hit = addMesh(g, shared.hit, shared.hitMat, 0, FLOOR_Y + WALL_H/2, 0);
  return { side, top, hit, level: t.params.waterlevel, turb: t.params.turb };
}
const tankMeshes = TANKS.map(buildTank);

/* Water height and cloudiness move gently towards the current readings. */
const CLEAR_WATER = color(0x3fa9bd), CLOUDY_WATER = color(0x94835a);
const TURB_MAX = SLIDER_DEFS.find(d => d.key === 'turb').max;
function updateWater(m, params, ease){
  m.level += (params.waterlevel - m.level) * ease;
  m.turb += (params.turb - m.turb) * ease;
  const height = Math.max(0.001, m.level / 100 * WATER_MAX_H), cloud = Math.min(1, m.turb / TURB_MAX);
  m.side.scale.y = height;
  m.top.position.y = FLOOR_Y + height;
  m.side.visible = m.top.visible = m.level > 0.5;
  [m.side.material, m.top.material].forEach((material, isTop) => {
    material.color.copy(CLEAR_WATER).lerp(CLOUDY_WATER, cloud);
    material.opacity = (isTop ? 0.5 : 0.3) + cloud * 0.42;
  });
}
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
function rippleWater(m, time){
  if(calm.matches) return;
  const pos = m.top.geometry.attributes.position;
  for(let i = 0; i < pos.count; i++){
    const x = pos.getX(i), z = pos.getZ(i);
    pos.setY(i, 0.022 * Math.sin(x*1.7 + time*1.1) + 0.018 * Math.sin(z*2.1 - time*0.9 + x*0.6));
  }
  pos.needsUpdate = true;
  m.top.geometry.computeVertexNormals();
}

// ---------- sensor box: sits on the rim of the active tank ----------
const instrumentRig = new THREE.Group();
instrumentRig.position.x = TANKS[activeTank].x;
scene.add(instrumentRig);
const matBox = mat(0xf7f9fa, 0.5), matDark = mat(0x22343a, 0.6), matCable = mat(0x3c4d53, 0.8);

const device = new THREE.Group();
device.position.set(0, 0.55, TANK_R + 0.35);
instrumentRig.add(device);
addMesh(device, new THREE.BoxGeometry(2.3, 1.75, 0.45), matBox);
addMesh(device, new THREE.BoxGeometry(2.1, 1.5, 0.02), matDark, 0, 0.03, 0.23);
addMesh(device, new THREE.BoxGeometry(0.9, 0.12, 0.7), matDark, 0, -0.45, -0.35);   // bracket over the rim
const led = addMesh(device, new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial(), 1.0, 0.81, 0.23);

const solarGroup = new THREE.Group();
addMesh(solarGroup, new THREE.BoxGeometry(2.4, 0.05, 1.2), mat(0x1d3f66, 0.35));
addMesh(solarGroup, new THREE.CylinderGeometry(0.04, 0.04, 0.45, 10), matDark, 0, -0.22, 0);
solarGroup.position.set(0, 1.3, 0);
solarGroup.rotation.x = 0.3;
solarGroup.visible = false;
device.add(solarGroup);

/* The box shows the same readings it sends. */
const screenCanvas = document.createElement('canvas');
screenCanvas.width = 700; screenCanvas.height = 490;
const screenTexture = new THREE.CanvasTexture(screenCanvas);
screenTexture.encoding = THREE.sRGBEncoding;
addMesh(device, new THREE.PlaneGeometry(2.0, 1.4), new THREE.MeshBasicMaterial({ map: screenTexture }), 0, 0.03, 0.245);
function drawScreen(t){
  const c = screenCanvas.getContext('2d'), css = { ok:'#dff5ee', warn:'#ffc65c', crit:'#ff8a80' };
  c.fillStyle = '#10272d'; c.fillRect(0, 0, 700, 490);
  c.textBaseline = 'middle';
  c.font = '600 34px "Segoe UI", sans-serif'; c.fillStyle = '#7fd6df'; c.textAlign = 'left';
  c.fillText(t.name, 30, 40);
  SLIDER_DEFS.forEach(({ key, label }, i) => {
    const y = 104 + i * 56;
    c.font = '400 32px "Segoe UI", sans-serif'; c.fillStyle = '#a9c4ca'; c.textAlign = 'left';
    c.fillText(label, 30, y);
    c.font = '600 36px "Segoe UI", sans-serif'; c.fillStyle = css[WaterQuality.severity(key, t.reading)] || css.ok; c.textAlign = 'right';
    c.fillText(`${WaterQuality.format(key, t.reading[key])} ${WaterQuality.LIMITS[key].unit}`.trim(), 670, y);
  });
  screenTexture.needsUpdate = true;
}

// ---------- the seven sensors ----------
const PROBES = [
  { key:'do',       x:-1.5 }, { key:'ph',   x:-0.9 }, { key:'temp',     x:-0.3 },
  { key:'ammonia',  x:0.3 },  { key:'turb', x:0.9 },  { key:'salinity', x:1.5 },
  { key:'waterlevel', x:2.1, aboveWater:true },   // looks down at the surface
];
const probeTips = {};
PROBES.forEach(p => {
  const z = Math.sqrt(TANK_R*TANK_R - p.x*p.x) - 0.55, top = p.aboveWater ? 0.12 : -1.1;
  const cable = new THREE.CatmullRomCurve3([
    new THREE.Vector3(p.x * 0.45, 0.1, TANK_R + 0.12),
    new THREE.Vector3(p.x * 0.8, 0.28, TANK_R - 0.15),
    new THREE.Vector3(p.x, p.aboveWater ? 0.3 : 0, z + 0.05),
    new THREE.Vector3(p.x, top, z),
  ]);
  addMesh(instrumentRig, new THREE.TubeGeometry(cable, 32, 0.022, 8, false), matCable);
  addMesh(instrumentRig, new THREE.CylinderGeometry(0.07, 0.07, 0.42, 16), matDark, p.x, top - 0.18, z);
  probeTips[p.key] = addMesh(instrumentRig, new THREE.SphereGeometry(0.1, 18, 14), new THREE.MeshBasicMaterial(), p.x, top - 0.42, z);
});

/* Colours and the box screen follow the readings; called whenever they change. */
function refreshDevice(){
  const t = TANKS[activeTank];
  PROBES.forEach(({ key }) => {
    const sev = WaterQuality.severity(key, t.params);
    probeTips[key].material.color.copy(color(HEALTH_COLOR[sev === 'ok' ? 'good' : sev]));
  });
  led.material.color.copy(color(HEALTH_COLOR[tankHealth(t)]));
  drawScreen(t);
}

// ---------- indoor / outdoor ----------
document.getElementById('btn-indoor').onclick = () => setVariant(false);
document.getElementById('btn-outdoor').onclick = () => setVariant(true);
function setVariant(outdoor){
  solarGroup.visible = outdoor;
  document.getElementById('btn-indoor').classList.toggle('active', !outdoor);
  document.getElementById('btn-outdoor').classList.toggle('active', outdoor);
}

// ---------- camera: drag to rotate, scroll to zoom, click a tank ----------
/* "want" is where the user asked the camera to go; "cam" glides towards it. */
const want = { yaw:0.32, pitch:0.42, dist:15, x:TANKS[activeTank].x };
const cam = Object.assign({}, want);
const sceneEl = document.getElementById('scene');
let dragging = false, lastX = 0, lastY = 0, movedSinceDown = false;
sceneEl.addEventListener('pointerdown', e => {
  dragging = true; movedSinceDown = false; lastX = e.clientX; lastY = e.clientY;
  sceneEl.classList.add('dragging');
});
window.addEventListener('pointerup', e => {
  if(!dragging) return;
  dragging = false; sceneEl.classList.remove('dragging');
  if(!movedSinceDown) pickTank(e);
});
window.addEventListener('pointercancel', () => { dragging = false; sceneEl.classList.remove('dragging'); });
window.addEventListener('pointermove', e => {
  if(!dragging) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  if(!movedSinceDown && Math.abs(dx) + Math.abs(dy) <= 3) return;
  movedSinceDown = true;
  lastX = e.clientX; lastY = e.clientY;
  want.yaw -= dx * 0.005;
  want.pitch = Math.max(0.12, Math.min(1.3, want.pitch + dy * 0.004));
});
sceneEl.addEventListener('wheel', e => {
  want.dist = Math.max(7, Math.min(24, want.dist * Math.exp(e.deltaY * 0.0008)));
  e.preventDefault();
}, { passive:false });

const raycaster = new THREE.Raycaster();
function pickTank(e){
  raycaster.setFromCamera(new THREE.Vector2(e.clientX / window.innerWidth * 2 - 1, 1 - e.clientY / window.innerHeight * 2), camera);
  const hit = raycaster.intersectObjects(tankMeshes.map(m => m.hit))[0];
  if(hit) selectTank(tankMeshes.findIndex(m => m.hit === hit.object));
}
function updateCamera(ease){
  Object.keys(want).forEach(k => { cam[k] += (want[k] - cam[k]) * ease; });
  const flat = Math.cos(cam.pitch) * cam.dist;
  camera.position.set(cam.x + Math.sin(cam.yaw) * flat, Math.sin(cam.pitch) * cam.dist - 0.4, 1 + Math.cos(cam.yaw) * flat);
  camera.lookAt(cam.x, -0.4, 1);
}

// ---------- tank selector chips + sensor control panel + AquaLink wiring ----------
const tankSelectorEl = document.getElementById('tankSelector');
const sliderHostEl = document.getElementById('sliderHost');
const panelTankNameEl = document.getElementById('panelTankName');
const syncBadgeEl = document.getElementById('syncBadge');
const syncTextEl = document.getElementById('syncText');

function renderTankChips(){
  tankSelectorEl.innerHTML = TANKS.map((t,i)=>{
    const h = tankHealth(t);
    return `<div class="tank-chip ${i===activeTank?'active':''} ${h==='warn'?'warn':h==='crit'?'crit':''}" data-i="${i}">
      <span class="hdot"></span>Tank ${t.id}
    </div>`;
  }).join('');
  tankSelectorEl.querySelectorAll('.tank-chip').forEach(chip=>{
    chip.addEventListener('click', ()=> selectTank(parseInt(chip.dataset.i,10)));
  });
}

function renderSliders(){
  sliderHostEl.innerHTML = SLIDER_DEFS.map(d=>{
    const val = TANKS[activeTank].params[d.key];
    return `
    <div class="slider-row" data-key="${d.key}">
      <div class="srow-top">
        <label for="slide-${d.key}">${d.label}</label>
        <span class="sval" id="sval-${d.key}"></span>
      </div>
      <input type="range" id="slide-${d.key}" min="${d.min}" max="${d.max}" step="${d.step}" value="${val}">
      ${d.key === 'ammonia' ? '<div class="snote" id="toxicNote"></div>' : ''}
    </div>`;
  }).join('');
  updateSliderReadouts();
  SLIDER_DEFS.forEach(d=>{
    document.getElementById('slide-'+d.key).addEventListener('input', (e)=>{
      const v = parseFloat(e.target.value);
      TANKS[activeTank].params[d.key] = v;
      startReading(TANKS[activeTank]);   // the new value shows at once, exactly as set
      updateSliderReadouts();
      refreshDevice();
      renderTankChips();
      transmitReading();
    });
  });
}

/* Colours the track by safe, warning and critical zones. The ammonia limits apply
   to the toxic part, so its zones move with pH, temperature and salinity. */
function zoneTrack({ key, min, max }, params){
  const l = WaterQuality.LIMITS[key];
  const perUnit = key === 'ammonia' ? WaterQuality.toxicAmmonia(Object.assign({}, params, { ammonia:1 })) : 1;
  const zones = [['var(--red)', l.critMin], ['var(--amber)', l.safeMin], ['var(--green)', l.safeMax], ['var(--amber)', l.critMax], ['var(--red)', Infinity]];
  let from = 0;
  const stops = [];
  zones.forEach(([color, limit], i) => {
    if(limit === undefined) limit = i < 2 ? min : Infinity;   // no critical level on this side
    const to = Math.max(from, Math.min(1, (limit / perUnit - min) / (max - min)));
    // the thumb travels between 8px from each end of the track
    const at = f => f === 0 ? '0%' : f === 1 ? '100%' : `calc(8px + (100% - 16px) * ${f.toFixed(4)})`;
    if(to > from) stops.push(`${color} ${at(from)} ${at(to)}`);
    from = to;
  });
  return `linear-gradient(to right, ${stops.join(', ')})`;
}

/* refreshes every row, because pH, temperature and salinity change how toxic ammonia is */
function updateSliderReadouts(){
  const p = TANKS[activeTank].params;
  SLIDER_DEFS.forEach(d => {
    const { key } = d;
    document.getElementById('slide-'+key).style.setProperty('--track', zoneTrack(d, p));
    const el = document.getElementById('sval-'+key);
    el.textContent = `${WaterQuality.format(key, p[key])} ${WaterQuality.LIMITS[key].unit}`.trim();
    const sev = WaterQuality.severity(key, p);
    el.classList.toggle('warn', sev === 'warn');
    el.classList.toggle('crit', sev === 'crit');
  });
  document.getElementById('toxicNote').textContent = `Toxic part: ${WaterQuality.toxicAmmonia(p).toFixed(3)} mg/L`;
}

// light throttle (still feels instant) that always delivers the final value
const TRANSMIT_INTERVAL_MS = 40;
const sendReading = t => AquaLink.send({ type:'sensorUpdate', tank: t.id, params: t.reading });
let lastTransmit = -Infinity, transmitTimer = null;
const pendingTanks = new Set();
function flushReadings(){
  transmitTimer = null;
  lastTransmit = performance.now();
  pendingTanks.forEach(sendReading);
  pendingTanks.clear();
}
function transmitReading(){
  pendingTanks.add(TANKS[activeTank]);
  if(transmitTimer !== null) return;
  const wait = TRANSMIT_INTERVAL_MS - (performance.now() - lastTransmit);
  if(wait <= 0) flushReadings();
  else transmitTimer = setTimeout(flushReadings, wait);
}

function selectTank(i, opts={}){
  activeTank = i;
  panelTankNameEl.textContent = 'Tank ' + TANKS[i].id;
  renderTankChips();
  renderSliders();
  refreshDevice();
  want.x = TANKS[i].x;
  if(!opts.silent){
    AquaLink.send({ type:'tankSelect', tank: TANKS[i].id });
  }
}

function setConnected(isConnected){
  syncBadgeEl.classList.toggle('connected', isConnected);
  syncTextEl.textContent = isConnected ? 'Live-synced with dashboard' : 'Linking to dashboard…';
}

AquaLink.onMessage((msg)=>{
  if(!msg || !msg.type) return;
  setConnected(true);
  if(msg.type === 'tankSelect'){
    const idx = TANKS.findIndex(t => t.id === msg.tank);
    if(idx > -1 && idx !== activeTank) selectTank(idx, { silent:true });
  } else if(msg.type === 'requestState'){
    TANKS.forEach(sendReading);
    AquaLink.send({ type:'tankSelect', tank: TANKS[activeTank].id });
  } else if(msg.type === 'ping'){
    AquaLink.send({ type:'pong' });
  }
});

renderTankChips();
renderSliders();
refreshDevice();
// announce presence + push current readings so a dashboard opened first is populated instantly
AquaLink.send({ type:'requestState' });
setTimeout(() => TANKS.forEach(sendReading), 300);

/* Every sensor box reports regularly. The timer runs in a worker because browsers
   slow down normal timers in a background tab, and this tab is usually behind the dashboard. */
const READING_EVERY_MS = 5000;
const clock = new Worker(URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${READING_EVERY_MS})`])));
clock.onmessage = () => {
  TANKS.forEach(t => { takeReading(t); sendReading(t); });
  drawScreen(TANKS[activeTank]);
};

// ---------- size and animation ----------
function resize(){
  const w = window.innerWidth, h = window.innerHeight, narrow = w <= 760;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = narrow ? 58 : 38;
  // keep the tank in the space the slider panel leaves free
  camera.setViewOffset(w, h, narrow ? 0 : 140, narrow ? h * 0.2 : 0, w, h);
}
window.addEventListener('resize', resize);
resize();

let lastFrame = performance.now();
function animate(now){
  requestAnimationFrame(animate);
  const dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  const ease = 1 - Math.exp(-dt * 6);   // same speed on slow and fast screens
  updateCamera(ease);
  instrumentRig.position.x += (TANKS[activeTank].x - instrumentRig.position.x) * ease;
  tankMeshes.forEach((m, i) => updateWater(m, TANKS[i].params, ease));
  rippleWater(tankMeshes[activeTank], now / 1000);
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
