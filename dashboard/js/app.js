
/* ---------------- icon helpers ---------------- */
const ICONS = {
  drop: '<path d="M12 2c3 4 6 7.5 6 11.5A6 6 0 0 1 6 13.5C6 9.5 9 6 12 2z"/>',
  flask: '<path d="M9 2v6L4 19a2 2 0 0 0 1.8 3h12.4A2 2 0 0 0 20 19L15 8V2"/><path d="M9 2h6"/>',
  therm: '<path d="M14 14.76V4a2 2 0 0 0-4 0v10.76a4 4 0 1 0 4 0Z"/>',
  vial: '<path d="M9 2h6M12 2v6M8 8h8l3 11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3L8 8Z"/>',
  waves: '<path d="M2 8c1.5 1.5 3 1.5 4.5 0S9 6.5 10.5 8 13.5 9.5 15 8s3-1.5 4.5 0M2 14c1.5 1.5 3 1.5 4.5 0S9 12.5 10.5 14s3 1.5 4.5 0 3-1.5 4.5 0M2 20c1.5 1.5 3 1.5 4.5 0S9 18.5 10.5 20s3 1.5 4.5 0 3-1.5 4.5 0"/>',
  salinity: '<path d="M6 3c0 4-4 5-4 9a4 4 0 0 0 8 0c0-4-4-5-4-9Z"/><path d="M16 9c0 4-4 5-4 9a4 4 0 0 0 8 0c0-4-4-5-4-9Z"/>',
  waterlevel: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 13h16"/>',
};
function icon(name, extra=''){ return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${ICONS[name]}</svg>`; }

/* ---------------- i18n ---------------- */
let currentLang = 'en';
/* pick the Arabic field ("xAr") when in Arabic mode, falling back to the English one */
function T(o, k){ if(currentLang === 'ar' && o[k+'Ar'] !== undefined) return o[k+'Ar']; return o[k]; }
function txt(key){ const dict = I18N[currentLang] || I18N.en; return dict[key] !== undefined ? dict[key] : (I18N.en[key] || ''); }
const I18N = {
  en: {
    'nav.reports':'Reports', 'tab.reports':'Reports', 'sidebar.open':'Open the sidebar', 'sidebar.close':'Close the sidebar',
    'ai.logTitle':'Answers', 'ai.clear':'Clear', 'ai.empty':'No new answers. Old ones are in Reports.', 'ai.nextAdvice':'Next advice at {next}',
    'ai.left':'Questions left today: {n}.', 'ai.summaryUsed':'The daily summary is already used today.',
    'alerts.none':'No problems right now. Finished alerts are in Reports.',
    'reports.all':'All', 'reports.summaries':'Summaries', 'reports.questions':'Questions', 'reports.today':'Today', 'reports.yesterday':'Yesterday',
    'reports.none':'Nothing here yet. Finished alerts, summaries and old answers appear here.', 'reports.delete':'Delete all', 'reports.keep':'Keep them',
    'reports.deleteTitle':'Delete all reports?', 'reports.deleteText':'All finished alerts, summaries and old answers will be deleted. You cannot undo this.',
    'nav.dashboard':'Dashboard', 'nav.ai':'AI Suggestions', 'nav.alerts':'Alerts',
    'nav.device':'Device Status', 'nav.tanks':'Tanks', 'nav.settings':'Settings', 'nav.help':'Help',
    'topbar.tank1':'Tank 1', 'topbar.tank2':'Tank 2', 'topbar.tank3':'Tank 3',
    'topbar.chooseTank':'Choose tank', 'topbar.online':'Online', 'topbar.offline':'Offline', 'dash.oldData':'No data from the sensor box since {time}. The numbers below are old. Check the tank yourself.', 'topbar.userName':'Aqua Farmer',
    'tab.home':'Home', 'tab.ai':'AI', 'tab.alerts':'Alerts', 'tab.more':'More', 'tab.close':'Close',
    'dash.title':'Dashboard',
    'dash.readings':'{tank} readings', 'dash.lastReading':'Last reading {time}', 'dash.safe':'Safe range', 'dash.whatToDo':'What to do', 'dash.allAdvice':'All advice',
    'dash.allSafe':'All readings are safe.', 'dash.moreProblems':'Other problems: {n}',
    'dash.noDataYet':'No data from this tank yet.', 'dash.noDataSince':'No data since {time}.', 'dash.lastWasCritical':'Its last reading was critical.',
    'dash.offlineStep':'Check the tank yourself, then the sensor box and its power.',
    'level.ok':'Safe', 'level.low':'Low', 'level.high':'High', 'level.veryLow':'Very low', 'level.veryHigh':'Very high', 'level.old':'Old',
    'trend.up':'Rising', 'trend.down':'Falling',
    'dash.toxicPart':'Toxic part', 'dash.toxicUnknown':'needs pH, temperature and salinity',
    'ai.ask':'Ask the fish expert', 'ai.askBtn':'Ask',
    'ai.placeholder':'Ask about your tanks, fish or water…', 'ai.summaryBtn':'Daily summary',
    'ai.adviceTitle':'Advice for each tank',
    'ai.dangerTitle':'Danger: act now', 'ai.dangerOk':'Got it', 'ai.dangerCleared':'This tank is no longer critical.', 'ai.retry':'Try again',
    'ai.level.safe':'Safe', 'ai.level.warning':'Warning', 'ai.level.critical':'Critical', 'ai.level.unknown':'Unknown', 'ai.wholeFarm':'Whole farm',
    'ai.cause':'Likely cause', 'ai.reason':'Why', 'ai.actions':'What to do now', 'ai.recheck':'Check again', 'ai.firstStep':'First step',
    'ai.kind.summary':'Daily summary', 'ai.source.ai':'AI',
    'ai.thinking':'The AI is analysing…',
    'ai.outOfScope':'I can only help with your fish, tanks and water.',
    'ai.err.nokey':'No AI key found. Add your Gemini key to dashboard/js/config.js.', 'ai.err.limit':"Today's AI limit for this is used up. It resets at midnight Pacific time.",
    'ai.err.quota':'Google says the free limit is reached. Try again later.', 'ai.err.config':'Google rejected the request. Check the key and model name in dashboard/js/config.js.',
    'ai.err.busy':'The AI service is busy. Try again in a few minutes.', 'ai.err.slow':'The AI took too long to answer. Try again in a few minutes.', 'ai.err.offline':'Could not reach the AI. Check the internet connection.',
    'ai.err.badanswer':'The AI gave an unclear answer.', 'ai.err.minute':'Too many questions at once. Wait a minute and try again.',
    'alerts.low':'{name} too low', 'alerts.high':'{name} too high',
    'alerts.soFar':'Started {start}, {length} so far', 'alerts.lasted':'{start} to {end}, lasted {length}',
    'alerts.noData':'Started {start}, no data since {end}', 'alerts.cut':'Started {start}, data stopped at {end}', 'alerts.unknownEnd':'End unknown',
    'alerts.worst.low':'Lowest', 'alerts.worst.high':'Highest', 'alerts.nextTime':'What to do if it happens again',
    'time.short':'less than 1 min', 'time.h':'h', 'time.min':'min',
    'device.box':'{tank} sensor box',
    'device.last':'Last reading: {time}', 'device.never':'No readings received yet',
    'tanks.temp':'Temperature', 'tanks.do':'Oxygen', 'tanks.viewDetails':'View details',
    'settings.language':'Language',
    'help.levels.q':'What do Safe, Warning and Critical mean?',
    'help.levels.a':'Safe: the reading is inside the safe range. Warning: it is outside the safe range, so fix it soon. Critical: the fish are in danger, act now.',
    'help.offline.q':'A tank says Offline. What should I do?',
    'help.offline.a':'No reading came for 20 seconds, so any numbers on the screen are old. Check the tank yourself, then the sensor box and its power.',
    'help.control.q':'Does AquaYield control my equipment?',
    'help.control.a':'No. It only shows readings and suggests steps. You decide and do them yourself.',
    'help.ai.q':'What if the AI does not answer?',
    'help.ai.a':'The free AI has a daily limit and needs internet. The built-in steps for each problem still appear without it.',
    'help.data.q':'Where are my readings and alerts kept?',
    'help.data.a':'Old alerts and answers are in Reports, up to 100 of each, in this browser only. Readings are not saved. Nothing is saved, and no alert appears, while the dashboard is closed.',
    'help.ranges.q':'Are the safe ranges right for my fish?',
    'help.ranges.a':'They are for barramundi in Red Sea water and were made for a test farm. Ask a fish farm expert to check them before you use them with real fish.',
  },
  ar: {
    'nav.reports':'التقارير', 'tab.reports':'التقارير', 'sidebar.open':'افتح القائمة الجانبية', 'sidebar.close':'أغلق القائمة الجانبية',
    'ai.logTitle':'الإجابات', 'ai.clear':'مسح', 'ai.empty':'لا توجد إجابات جديدة. الإجابات القديمة في التقارير.', 'ai.nextAdvice':'النصيحة التالية {next}',
    'ai.left':'الأسئلة المتبقية اليوم: {n}.', 'ai.summaryUsed':'تم استخدام الملخص اليومي اليوم.',
    'alerts.none':'لا توجد مشاكل الآن. التنبيهات المنتهية في التقارير.',
    'reports.all':'الكل', 'reports.summaries':'الملخصات', 'reports.questions':'الأسئلة', 'reports.today':'اليوم', 'reports.yesterday':'أمس',
    'reports.none':'لا يوجد شيء هنا بعد. تظهر هنا التنبيهات المنتهية والملخصات والإجابات القديمة.', 'reports.delete':'حذف الكل', 'reports.keep':'إبقاؤها',
    'reports.deleteTitle':'حذف كل التقارير؟', 'reports.deleteText':'سيتم حذف كل التنبيهات المنتهية والملخصات والإجابات القديمة. لا يمكن التراجع عن ذلك.',
    'nav.dashboard':'لوحة التحكم', 'nav.ai':'اقتراحات الذكاء الاصطناعي', 'nav.alerts':'التنبيهات',
    'nav.device':'حالة الجهاز', 'nav.tanks':'الخزانات', 'nav.settings':'الإعدادات', 'nav.help':'المساعدة',
    'topbar.tank1':'الخزان 1', 'topbar.tank2':'الخزان 2', 'topbar.tank3':'الخزان 3',
    'topbar.chooseTank':'اختر الخزان', 'topbar.online':'متصل', 'topbar.offline':'غير متصل', 'dash.oldData':'لا توجد بيانات من صندوق المستشعرات منذ {time}. الأرقام أدناه قديمة. افحص الخزان بنفسك.', 'topbar.userName':'مزارع الأحياء المائية',
    'tab.home':'الرئيسية', 'tab.ai':'الذكاء', 'tab.alerts':'التنبيهات', 'tab.more':'المزيد', 'tab.close':'إغلاق',
    'dash.title':'لوحة التحكم',
    'dash.readings':'قراءات {tank}', 'dash.lastReading':'آخر قراءة {time}', 'dash.safe':'النطاق الآمن', 'dash.whatToDo':'ماذا تفعل', 'dash.allAdvice':'كل النصائح',
    'dash.allSafe':'جميع القراءات آمنة.', 'dash.moreProblems':'مشاكل أخرى: {n}',
    'dash.noDataYet':'لا توجد بيانات من هذا الخزان بعد.', 'dash.noDataSince':'لا توجد بيانات منذ {time}.', 'dash.lastWasCritical':'كانت آخر قراءة حرجة.',
    'dash.offlineStep':'افحص الخزان بنفسك، ثم صندوق المستشعرات والكهرباء.',
    'level.ok':'آمن', 'level.low':'منخفض', 'level.high':'مرتفع', 'level.veryLow':'منخفض جدًا', 'level.veryHigh':'مرتفع جدًا', 'level.old':'قديمة',
    'trend.up':'في ارتفاع', 'trend.down':'في انخفاض',
    'dash.toxicPart':'الجزء السام', 'dash.toxicUnknown':'يتطلب الحموضة والحرارة والملوحة',
    'ai.ask':'اسأل خبير الأسماك', 'ai.askBtn':'اسأل',
    'ai.placeholder':'اسأل عن خزاناتك أو أسماكك أو الماء…', 'ai.summaryBtn':'الملخص اليومي',
    'ai.adviceTitle':'نصائح لكل خزان',
    'ai.dangerTitle':'خطر: تصرّف الآن', 'ai.dangerOk':'فهمت', 'ai.dangerCleared':'لم يعد هذا الخزان في حالة حرجة.', 'ai.retry':'حاول مرة أخرى',
    'ai.level.safe':'آمن', 'ai.level.warning':'تحذير', 'ai.level.critical':'حرج', 'ai.level.unknown':'غير معروف', 'ai.wholeFarm':'المزرعة كاملة',
    'ai.cause':'السبب المحتمل', 'ai.reason':'لماذا', 'ai.actions':'ماذا تفعل الآن', 'ai.recheck':'أعد الفحص', 'ai.firstStep':'الخطوة الأولى',
    'ai.kind.summary':'الملخص اليومي', 'ai.source.ai':'ذكاء اصطناعي',
    'ai.thinking':'الذكاء الاصطناعي يحلل…',
    'ai.outOfScope':'يمكنني المساعدة فقط في أسماكك وخزاناتك ومائك.',
    'ai.err.nokey':'لا يوجد مفتاح. أضف مفتاح Gemini إلى الملف dashboard/js/config.js.', 'ai.err.limit':'انتهى الحد اليومي لهذا الاستخدام. يتجدد عند منتصف الليل بتوقيت المحيط الهادئ.',
    'ai.err.quota':'تم بلوغ الحد المجاني من Google. حاول لاحقًا.', 'ai.err.config':'رفضت Google الطلب. تحقق من المفتاح واسم النموذج في dashboard/js/config.js.',
    'ai.err.busy':'الخدمة مشغولة. حاول بعد بضع دقائق.', 'ai.err.slow':'استغرق الذكاء الاصطناعي وقتًا طويلًا. حاول بعد بضع دقائق.', 'ai.err.offline':'تعذر الوصول إلى الذكاء الاصطناعي. تحقق من الإنترنت.',
    'ai.err.badanswer':'إجابة الذكاء الاصطناعي غير واضحة.', 'ai.err.minute':'أسئلة كثيرة في وقت واحد. انتظر دقيقة ثم حاول.',
    'alerts.low':'{name} أقل من الحد الآمن', 'alerts.high':'{name} أعلى من الحد الآمن',
    'alerts.soFar':'بدأت {start}، منذ {length}', 'alerts.lasted':'من {start} إلى {end}، استمرت {length}',
    'alerts.noData':'بدأت {start}، لا بيانات منذ {end}', 'alerts.cut':'بدأت {start}، توقفت البيانات {end}', 'alerts.unknownEnd':'النهاية غير معروفة',
    'alerts.worst.low':'أدنى قراءة', 'alerts.worst.high':'أعلى قراءة', 'alerts.nextTime':'ماذا تفعل إذا تكررت',
    'time.short':'أقل من دقيقة', 'time.h':'س', 'time.min':'د',
    'device.box':'صندوق مستشعرات {tank}',
    'device.last':'آخر قراءة: {time}', 'device.never':'لم تصل أي قراءات بعد',
    'tanks.temp':'الحرارة', 'tanks.do':'الأكسجين', 'tanks.viewDetails':'عرض التفاصيل',
    'settings.language':'اللغة',
    'help.levels.q':'ماذا تعني آمن وتحذير وحرج؟',
    'help.levels.a':'آمن: القراءة داخل النطاق الآمن. تحذير: القراءة خارج النطاق الآمن، عالجها قريبًا. حرج: الأسماك في خطر، تصرّف الآن.',
    'help.offline.q':'الخزان غير متصل. ماذا أفعل؟',
    'help.offline.a':'لم تصل أي قراءة منذ 20 ثانية، لذلك أي أرقام على الشاشة قديمة. افحص الخزان بنفسك، ثم صندوق المستشعرات والكهرباء.',
    'help.control.q':'هل يتحكم AquaYield بمعداتي؟',
    'help.control.a':'لا. هو يعرض القراءات ويقترح الخطوات فقط. أنت تقرر وتنفذها بنفسك.',
    'help.ai.q':'ماذا لو لم يُجب الذكاء الاصطناعي؟',
    'help.ai.a':'للذكاء الاصطناعي المجاني حد يومي ويحتاج إلى الإنترنت. الخطوات المدمجة لكل مشكلة تظهر حتى بدونه.',
    'help.data.q':'أين تُحفظ القراءات والتنبيهات؟',
    'help.data.a':'التنبيهات والإجابات القديمة في التقارير، حتى 100 من كل نوع، في هذا المتصفح فقط. القراءات لا تُحفظ. عند إغلاق لوحة التحكم لا يُحفظ شيء ولا يظهر أي تنبيه.',
    'help.ranges.q':'هل النطاقات الآمنة مناسبة لأسماكي؟',
    'help.ranges.a':'هي لأسماك الباراموندي في مياه البحر الأحمر، ووُضعت لمزرعة تجريبية. اطلب من خبير استزراع مراجعتها قبل استخدامها مع أسماك حقيقية.',
  }
};

function applyLanguage(lang){
  currentLang = lang;
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.getElementById('langBtnLabel').textContent = lang === 'ar' ? 'English' : 'العربية';

  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const key = el.getAttribute('data-i18n');
    const dict = I18N[lang] || I18N.en;
    if(dict[key] !== undefined) el.innerHTML = dict[key];
  });

  renderConnection();
  renderParams();
  renderAlertsPage();
  renderReports();
  renderTanks();
  showLanguage();
  setSidebar(sidebarClosed());
  if(typeof renderAiPanels === 'function') renderAiPanels();   // ai-assistant.js loads after this file
  try{ localStorage.setItem('__aquayield_lang__', lang); }catch(e){}
}

document.getElementById('langToggle').addEventListener('click', ()=>{
  applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
});

document.getElementById('langSeg').addEventListener('click', e => {
  const lang = e.target.closest('button')?.dataset.lang;
  if(lang) applyLanguage(lang);
});
function showLanguage(){
  document.querySelectorAll('#langSeg button').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === currentLang);
    b.setAttribute('aria-pressed', b.dataset.lang === currentLang);
  });
}

/* ---------------- data ---------------- */
/* Units, safe ranges and gauge scales come from shared/water-quality.js.
   "pos" is the gauge marker position (0-100), or null when it can't be placed. */
const params = [
  {key:'do',         name:'Dissolved Oxygen (DO)', nameAr:'الأكسجين الذائب (DO)', icon:'drop'},
  {key:'ph',         name:'pH', nameAr:'الأس الهيدروجيني (pH)', icon:'flask'},
  {key:'temp',       name:'Temperature', nameAr:'درجة الحرارة', icon:'therm'},
  {key:'ammonia',    name:'Total Ammonia', nameAr:'الأمونيا الكلية', icon:'vial'},
  {key:'turb',       name:'Turbidity (Cloudiness)', nameAr:'العكارة', icon:'waves'},
  {key:'salinity',   name:'Salinity', nameAr:'الملوحة', icon:'salinity'},
  {key:'waterlevel', name:'Water Level', nameAr:'مستوى الماء', icon:'waterlevel'},
];

const tanks = [{ id:1 }, { id:2 }, { id:3 }];

/* ---------------- render helpers ---------------- */
/* gauge background: red / amber / green bands placed at the real limits */
function gaugeGradient(l){
  const at = v => ((v - l.gaugeMin) / (l.gaugeMax - l.gaugeMin)) * 100;
  const red = 'var(--red-500)', amber = 'var(--amber-500)', green = 'var(--green-500)';
  const bands = [];
  let from = 0;
  const band = (color, to) => { if(to > from) bands.push(`${color} ${from}% ${to}%`); from = Math.max(from, to); };
  if(l.critMin !== undefined) band(red, at(l.critMin));
  band(amber, at(l.safeMin));
  band(green, at(l.safeMax));
  band(amber, l.critMax !== undefined ? at(l.critMax) : 100);
  band(red, 100);
  return `linear-gradient(90deg, ${bands.join(', ')})`;
}
function safeRangeText(key){
  const l = WaterQuality.LIMITS[key];
  return `${l.safeMin} – ${l.safeMax}${l.unit ? ' ' + l.unit : ''}`;
}
/* "0.005 mg/L", or null when pH, temperature or salinity is missing */
function toxicAmmoniaText(readings){
  const v = WaterQuality.toxicAmmonia(readings);
  return v === null ? null : `${v.toFixed(3)} mg/L`;
}

/* Says in words how a reading compares with its safe range. */
function levelChip(key, readings, old){
  const sev = WaterQuality.severity(key, readings);
  if(sev === null) return '';
  if(old) return `<span class="ai-level">${txt('level.old')}</span>`;
  if(sev === 'ok') return `<span class="ai-level safe">${txt('level.ok')}</span>`;
  const side = WaterQuality.judged(key, readings) < WaterQuality.LIMITS[key].safeMin ? 'Low' : 'High';
  return sev === 'crit' ? `<span class="ai-level critical">${txt('level.very' + side)}</span>`
    : `<span class="ai-level warning">${txt('level.' + side.toLowerCase())}</span>`;
}
function trendHtml(key){
  const dir = trendOf(selectedTankId, key);
  if(!dir) return '';
  const path = dir === 'up' ? '<path d="M12 19V5M6 11l6-6 6 6"/>' : '<path d="M12 5v14M6 13l6 6 6-6"/>';
  return `<span class="param-trend"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>${txt('trend.' + dir)}</span>`;
}

function renderParams(){
  const grid = document.getElementById('paramsGrid');
  const readings = readingsByTank[selectedTankId] || {}, old = !liveTanks.has(selectedTankId);
  grid.innerHTML = params.map(p => {
    const l = WaterQuality.LIMITS[p.key];
    const sev = WaterQuality.severity(p.key, readings);
    const cls = sev === 'crit' ? 'is-critical' : sev === 'warn' ? 'is-warning' : '';
    const toxic = p.key === 'ammonia'
      ? `<div class="param-note">${txt('dash.toxicPart')}: <b dir="ltr">${toxicAmmoniaText(readings) || ''}</b>${toxicAmmoniaText(readings) ? '' : txt('dash.toxicUnknown')}</div>`
      : '';
    return `
    <div class="card param-card ${cls}" data-key="${p.key}">
      <div class="param-top">
        <div class="param-icon">${icon(p.icon)}</div>
        <div class="param-name">${T(p,'name')}</div>
      </div>
      <div class="param-value"><span dir="ltr">${p.value}<span class="unit">${p.value === '--' ? '' : l.unit}</span></span></div>
      <div class="param-state">${levelChip(p.key, readings, old)}${old ? '' : trendHtml(p.key)}</div>
      ${toxic}
      <div class="gauge-track" style="background:${gaugeGradient(l)};">
        ${p.pos === null ? '' : `<div class="gauge-marker" style="left:${p.pos}%;"></div>`}
      </div>
      <div class="gauge-range"><span>${txt('dash.safe')}${p.key === 'ammonia' ? ' (' + txt('dash.toxicPart') + ')' : ''}</span><span dir="ltr">${safeRangeText(p.key)}</span></div>
    </div>`;
  }).join('');
}

/* When each tank last sent something, also before this page was opened. */
const LAST_SEEN_KEY = '__aquayield_last_seen__';
let seenBefore = {};
try{ seenBefore = JSON.parse(localStorage.getItem(LAST_SEEN_KEY)) || {}; }catch(e){}
function lastSeen(tankId){ return lastReadingAt[tankId] ?? seenBefore[tankId]; }
function saveLastSeen(){
  try{ localStorage.setItem(LAST_SEEN_KEY, JSON.stringify(Object.assign({}, seenBefore, lastReadingAt))); }catch(e){}
}
setInterval(saveLastSeen, 30 * 1000);
window.addEventListener('pagehide', saveLastSeen);
// readings saved by the removed History page
tanks.forEach(t => { try{ localStorage.removeItem(`__aquayield_log_${t.id}__`); }catch(e){} });

/* The Tanks and Device Status pages. The buttons are made once, so a click is never lost in a redraw. */
const TANK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg>';
document.getElementById('tanksGrid').innerHTML = tanks.map(t =>
  `<div class="card tank-card"><div class="tank-info"></div><button class="btn-secondary" data-details="${t.id}"></button></div>`).join('');
function renderTanks(){
  const names = currentLang === 'ar' ? TANK_NAME_BY_ID_AR : TANK_NAME_BY_ID;
  const pill = online => `<span class="status-pill ${online ? '' : 'off'}"><span class="dot"></span> ${txt(online ? 'topbar.online' : 'topbar.offline')}</span>`;
  const seen = id => lastSeen(id) === undefined ? txt('device.never') : txt('device.last').replace('{time}', whenText(lastSeen(id)));

  document.querySelectorAll('.tank-card').forEach((card, i) => {
    const id = tanks[i].id, online = liveTanks.has(id), readings = online ? readingsByTank[id] : {};
    const stat = key => `<div class="tank-stat"><div class="l">${txt('tanks.' + key)}</div>
      <div class="v"><span dir="ltr">${readings[key] === undefined ? '--' : `${WaterQuality.format(key, readings[key])} ${WaterQuality.LIMITS[key].unit}`}</span> ${levelChip(key, readings)}</div></div>`;
    const level = { ok:'safe', warn:'warning', crit:'critical' }[WaterQuality.worst(readings)];
    card.querySelector('.tank-info').innerHTML = `
      <div class="tank-card-top">
        <div class="tank-card-id"><div class="tank-avatar ${online ? '' : 'off'}">${TANK_ICON}</div>
          <div><h2 class="tank-name">${names[id]}</h2><div class="tank-updated">${seen(id)}</div></div></div>
        ${online && level ? `<span class="ai-level ${level}">${txt('ai.level.' + level)}</span>` : pill(online)}
      </div>
      <div class="tank-stats">${stat('do')}${stat('temp')}</div>`;
    const button = card.querySelector('button');
    button.textContent = txt('tanks.viewDetails');
    button.setAttribute('aria-label', `${txt('tanks.viewDetails')}: ${names[id]}`);
  });

  document.getElementById('deviceList').innerHTML = tanks.map(({ id }) => `
    <div class="device-row"><div><h2 class="tank-name">${txt('device.box').replace('{tank}', names[id])}</h2>
      <div class="tank-updated">${seen(id)}</div>${liveTanks.has(id) ? '' : `<p>${txt('dash.offlineStep')}</p>`}</div>${pill(liveTanks.has(id))}</div>`).join('');
}
document.getElementById('tanksGrid').addEventListener('click', e => {
  const id = Number(e.target.closest('[data-details]')?.dataset.details);
  if(!id) return;
  switchSelectedTank(id);
  goTo('dashboard');
  document.getElementById('readingsHead').scrollIntoView();
});

/* ---------------- nav / interactivity ---------------- */
/* Phone menu: the same pages as the sidebar, with its icons. */
const TABS = { dashboard:'tab.home', ai:'tab.ai', alerts:'tab.alerts', reports:'tab.reports' };
const MORE_PAGES = ['tanks', 'device', 'settings', 'help'];
const moreMenu = document.getElementById('moreMenu');
function buildPhoneMenu(){
  const inSidebar = page => document.querySelector(`#navList [data-page="${page}"]`);
  document.getElementById('tabbar').innerHTML = Object.keys(TABS).map(page =>
    `<button data-page="${page}">${inSidebar(page).querySelector('svg').outerHTML}<span data-i18n="${TABS[page]}">${txt(TABS[page])}</span>${page === 'alerts' ? '<span class="nav-badge" hidden></span>' : ''}</button>`).join('')
    + `<button id="moreBtn" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg><span data-i18n="tab.more">${txt('tab.more')}</span></button>`;
  document.getElementById('moreList').append(...MORE_PAGES.map(page => inSidebar(page).cloneNode(true)));
  document.getElementById('moreBtn').addEventListener('click', () => moreMenu.showModal());
  document.getElementById('moreClose').addEventListener('click', () => moreMenu.close());
  moreMenu.addEventListener('click', e => { if(e.target === moreMenu) moreMenu.close(); });   // a tap outside the menu
}
buildPhoneMenu();

/* The sidebar closes to icons only; the choice is kept (index.html reads it before the first paint). */
function setSidebar(closed){
  document.documentElement.classList.toggle('sidebar-closed', closed);
  const button = document.getElementById('sidebarToggle'), label = txt(closed ? 'sidebar.open' : 'sidebar.close');
  button.setAttribute('aria-expanded', !closed);
  button.setAttribute('aria-label', label);
  button.title = label;
}
const sidebarClosed = () => document.documentElement.classList.contains('sidebar-closed');
document.getElementById('sidebarToggle').addEventListener('click', () => {
  setSidebar(!sidebarClosed());
  try{ localStorage.setItem('__aquayield_sidebar__', sidebarClosed() ? 'closed' : 'open'); }catch(e){}
});

/* The page is kept in the address (#alerts), so the phone's Back button works. */
function showPage(){
  const wanted = location.hash.slice(1), page = document.getElementById('page-' + wanted) ? wanted : 'dashboard';
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + page));
  document.querySelectorAll('[data-page]').forEach(n => {
    n.classList.toggle('active', n.dataset.page === page);
    if(n.dataset.page === page) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current');
  });
  document.getElementById('moreBtn').classList.toggle('active', MORE_PAGES.includes(page));
  renderAlertsPage();
  renderReports();
}
function goTo(page){
  if(moreMenu.open) moreMenu.close();
  if(location.hash.slice(1) !== page) history.pushState(null, '', '#' + page);
  showPage();
  window.scrollTo(0, 0);
  document.getElementById('content').focus({ preventScroll:true });
}
window.addEventListener('popstate', showPage);
document.querySelectorAll('[data-page]').forEach(n=>n.addEventListener('click', ()=>goTo(n.dataset.page)));
document.querySelectorAll('[data-page-link]').forEach(n=>n.addEventListener('click', e=>{e.preventDefault(); goTo(n.dataset.pageLink);}));

/* =========================================================================
   AQUALINK — receiving end of the real-time bridge from the 3D device
   simulation (File 1). See the matching comment block in that file for the
   full explanation of the transport (BroadcastChannel + localStorage relay,
   same-origin required).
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

let selectedTankId = 1;
let syncConnected = false;
const paramByKey = {}; params.forEach(p => { paramByKey[p.key] = p; });

/* Latest known readings per tank. `params` only holds what is on screen, so
   switching tanks reloads it from here. */
const readingsByTank = {};
tanks.forEach(t => { readingsByTank[t.id] = {}; });

/* Tanks that are sending readings now, and what changed over time. */
const liveTanks = new Set();
const lastReadingAt = {};    // tankId -> time of the newest message from the device
const OFFLINE_AFTER_MS = 20 * 1000;   // the device reports every 5 seconds
const readingHistory = {};   // tankId -> [{ ts, readings }], oldest first
const HISTORY_MS = 15 * 60 * 1000;
function recordHistory(tankId, readings){
  const list = readingHistory[tankId] = readingHistory[tankId] || [], now = Date.now();
  const last = list[list.length - 1];
  // while a value is moving fast keep one sample a second, but never overwrite the first
  if(list.length > 1 && now - last.ts < 1000) last.readings = readings;
  else list.push({ ts: now, readings });
  // keep one sample older than the window as the starting point
  while(list.length > 2 && now - list[1].ts > HISTORY_MS) list.shift();
}

/* How far a reading must move to count as a real change: sensors wander a little all the time. */
function realMove(key){
  const l = WaterQuality.LIMITS[key];
  return key === 'ammonia' ? 0.05 : Math.max((l.safeMax - l.safeMin) * 0.15, 2 / 10 ** l.decimals);
}
/* 'up', 'down' or null: which way a reading moved last. Averages of 3 samples are
   compared so sensor noise does not draw an arrow. */
const TREND_MS = 5 * 60 * 1000;
function trendOf(tankId, key){
  const values = (readingHistory[tankId] || [])
    .filter(x => Date.now() - x.ts <= TREND_MS && x.readings[key] !== undefined).map(x => x.readings[key]);
  const average = end => (values[end] + values[end - 1] + values[end - 2]) / 3;
  const now = average(values.length - 1);
  for(let i = values.length - 2; i >= 2; i--){
    const change = now - average(i);
    if(Math.abs(change) > realMove(key) + 1e-9) return change > 0 ? 'up' : 'down';
  }
  return null;
}

function showTankReadings(tankId){
  const readings = readingsByTank[tankId] || {};
  Object.keys(paramByKey).forEach(key => {
    const p = paramByKey[key], v = readings[key], l = WaterQuality.LIMITS[key];
    const judged = WaterQuality.judged(key, readings);
    p.value = v === undefined ? '--' : WaterQuality.format(key, v);
    p.pos = judged === null ? null
      : Math.max(0, Math.min(100, ((judged - l.gaugeMin) / (l.gaugeMax - l.gaugeMin)) * 100));
  });
}
showTankReadings(selectedTankId);

function setSyncConnected(v){
  if(syncConnected !== v) logEvent(v ? 'Device simulator connected' : 'Device simulator disconnected');
  syncConnected = v;
}

/* The one place that says whether the tank on screen is sending data. Warns when its numbers are old. */
function renderConnection(){
  const online = liveTanks.has(selectedTankId), last = lastReadingAt[selectedTankId];
  const names = currentLang === 'ar' ? TANK_NAME_BY_ID_AR : TANK_NAME_BY_ID;
  document.getElementById('tankPicker').setAttribute('aria-label', txt('topbar.chooseTank'));
  document.getElementById('onlinePill').classList.toggle('off', !online);
  document.getElementById('onlinePillText').textContent = txt(online ? 'topbar.online' : 'topbar.offline');
  document.getElementById('readingsTitle').textContent = txt('dash.readings').replace('{tank}', names[selectedTankId]);
  const old = !online && last !== undefined, note = document.getElementById('oldDataNote');
  const lastEl = document.getElementById('lastReading');
  lastEl.hidden = !online;
  if(online) lastEl.textContent = txt('dash.lastReading').replace('{time}', clockTime(last));
  note.hidden = !old;
  if(old) note.textContent = txt('dash.oldData').replace('{time}', clockTime(last));
  document.getElementById('paramsGrid').classList.toggle('old', old);
}

/* A tank that stops reporting goes offline, so nobody trusts old numbers. */
function checkConnection(){
  const silent = tanks.filter(t => liveTanks.has(t.id) && Date.now() - lastReadingAt[t.id] > OFFLINE_AFTER_MS);
  if(!silent.length) return;
  silent.forEach(t => liveTanks.delete(t.id));
  saveLastSeen();
  if(!liveTanks.size) setSyncConnected(false);
  renderConnection();
  renderParams();
  renderAlertsPage();
  renderReports();
  renderTanks();
  if(typeof renderAiPanels === 'function') renderAiPanels();
}
setInterval(checkConnection, 1000);

/* Rolling log of things that changed in the app (alerts fired/cleared,
   readings crossing thresholds, tank/sync events). The AI assistant reads
   this so it can talk about *what changed*, not just the current snapshot. */
const recentEvents = [];
function logEvent(text, tankId){
  recentEvents.unshift({
    text,
    tank: TANK_NAME_BY_ID[tankId] || null,
    ts: new Date().toISOString()
  });
  if(recentEvents.length > 30) recentEvents.length = 30;
}

function clockTime(ts){ return new Date(ts).toLocaleTimeString('en-GB', { hour:'2-digit', minute:'2-digit' }); }
function applyReading(tankId, readingParams){
  const before = readingsByTank[tankId] || {};
  const readings = Object.assign({}, before, readingParams);
  readingsByTank[tankId] = readings;
  const wasOffline = !liveTanks.has(tankId);
  liveTanks.add(tankId);
  lastReadingAt[tankId] = Date.now();
  setSyncConnected(true);
  recordHistory(tankId, readings);
  checkAlerts(tankId, readings);

  // only touch the visible params/gauges when this reading is for the tank currently on screen
  if(tankId === selectedTankId){
    showTankReadings(tankId);
    renderParams();
    renderConnection();
  }
  if(typeof renderTankOverview === 'function') wasOffline ? renderAiPanels() : renderTankOverview();   // a reading can arrive before that file has loaded
  renderAlertsPage();
  renderReports();
  renderTanks();
}

const TANK_NAME_BY_ID = { 1:'Tank 1', 2:'Tank 2', 3:'Tank 3' };
const TANK_NAME_BY_ID_AR = { 1:'الخزان 1', 2:'الخزان 2', 3:'الخزان 3' };

function switchSelectedTank(tankId, opts={}){
  selectedTankId = tankId;
  document.getElementById('tankPicker').selectedIndex = tankId - 1;
  showTankReadings(tankId);
  renderConnection();
  renderParams();
  if(typeof renderTankOverview === 'function') renderTankOverview();
  if(!opts.silent) AquaLink.send({ type:'tankSelect', tank: tankId });
}

document.getElementById('tankPicker').addEventListener('change', (e)=>{
  switchSelectedTank(e.target.selectedIndex + 1);
});

AquaLink.onMessage((msg)=>{
  if(!msg || !msg.type) return;
  if(msg.type === 'sensorUpdate'){
    applyReading(msg.tank, msg.params);
  } else if(msg.type === 'tankSelect'){
    if(msg.tank <= 3 && msg.tank !== selectedTankId){
      switchSelectedTank(msg.tank, { silent:true });
    }
  } else if(msg.type === 'requestState'){
    AquaLink.send({ type:'pong' });
  }
});

// ask the simulation (if already open) to push its current readings immediately
AquaLink.send({ type:'requestState' });

/* init */
showPage();
renderConnection();
renderParams();
renderAlertsPage();
renderTanks();
showLanguage();
setSidebar(sidebarClosed());

let savedLang = 'en';
try{ savedLang = localStorage.getItem('__aquayield_lang__') || 'en'; }catch(e){}
if(savedLang === 'ar') applyLanguage('ar');
