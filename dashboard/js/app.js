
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
function healthLabel(h){
  if(currentLang !== 'ar') return h;
  const map = { Good:'جيد', Warning:'تحذير', Critical:'حرج', '--':'--' };
  return map[h] !== undefined ? map[h] : h;
}

const I18N = {
  en: {
    'nav.dashboard':'Dashboard', 'nav.ai':'AI Suggestions', 'nav.alerts':'Alerts', 'nav.history':'History &amp; Trends',
    'nav.device':'Device Status', 'nav.tanks':'Tanks', 'nav.reports':'Reports', 'nav.settings':'Settings', 'nav.help':'Help &amp; Support',
    'sidebar.helpText':"Need help? We're here for you.", 'sidebar.contactSupport':'Contact Support',
    'topbar.tank1':'Tank 1', 'topbar.tank2':'Tank 2', 'topbar.tank3':'Tank 3',
    'topbar.chooseTank':'Choose tank', 'topbar.online':'Online', 'topbar.offline':'Offline', 'dash.oldData':'No data from the sensor box since {time}. The numbers below are old. Check the tank yourself.', 'topbar.userName':'Aqua Farmer',
    'tab.home':'Home', 'tab.ai':'AI', 'tab.alerts':'Alerts', 'tab.history':'History', 'tab.more':'More', 'tab.close':'Close',
    'dash.title':'Dashboard', 'dash.subtitle':'All your tanks, problems first.',
    'dash.readings':'{tank} readings', 'dash.lastReading':'Last reading {time}', 'dash.safe':'Safe range', 'dash.whatToDo':'What to do', 'dash.allAdvice':'All advice',
    'dash.allSafe':'All readings are safe.', 'dash.moreProblems':'Other problems: {n}',
    'dash.noDataYet':'No data from this tank yet.', 'dash.noDataSince':'No data since {time}.', 'dash.lastWasCritical':'Its last reading was critical.',
    'dash.offlineStep':'Check the tank yourself, then the sensor box and its power.',
    'level.ok':'Safe', 'level.low':'Low', 'level.high':'High', 'level.veryLow':'Very low', 'level.veryHigh':'Very high', 'level.old':'Old',
    'trend.up':'Rising', 'trend.down':'Falling',
    'dash.recentAlerts':'Recent Alerts', 'dash.quickOverview':'Quick Overview',
    'dash.avgDo':'Average DO (Today)', 'dash.avgPh':'Average pH (Today)', 'dash.avgTemp':'Water Temp (Avg)',
    'dash.toxicPart':'Toxic part', 'dash.toxicUnknown':'needs pH, temperature and salinity',
    'ai.subtitle':'Barramundi expert for your tanks. It suggests; you decide.', 'ai.ask':'Ask the fish expert', 'ai.askBtn':'Ask',
    'ai.placeholder':'Ask about your tanks, fish or water…', 'ai.summaryBtn':'Daily summary', 'ai.logTitle':'Answers and alerts',
    'ai.adviceTitle':'Advice for each tank', 'ai.adviceTimes':'Updated {time}. Next advice at {next}.', 'ai.status':'Tank status', 'ai.tankSafe':'No problems right now',
    'ai.dangerTitle':'Danger: act now', 'ai.dangerOk':'Got it', 'ai.dangerCleared':'This tank is no longer critical.', 'ai.retry':'Try again',
    'ai.usedToday':'AI used today:', 'ai.use.alert':'alerts', 'ai.use.question':'questions', 'ai.use.advice':'tank advice', 'ai.use.summary':'summary',
    'ai.level.safe':'Safe', 'ai.level.warning':'Warning', 'ai.level.critical':'Critical', 'ai.level.unknown':'Unknown', 'ai.wholeFarm':'Whole farm',
    'ai.problem':'What is wrong', 'ai.cause':'Likely cause', 'ai.reason':'Why', 'ai.actions':'What to do now', 'ai.recheck':'Check again', 'ai.firstStep':'First step',
    'ai.kind.alert':'Problem detected', 'ai.kind.summary':'Daily summary', 'ai.source.ai':'AI', 'ai.source.builtin':'Built-in steps',
    'ai.thinking':'The AI is analysing…', 'ai.empty':'No answers yet.', 'ai.noDevice':'Waiting for live readings.',
    'ai.outOfScope':'I can only help with your fish, tanks and water.',
    'ai.err.nokey':'No AI key found. Add your Gemini key to dashboard/js/config.js.', 'ai.err.limit':"Today's AI limit for this is used up. It resets at midnight Pacific time.",
    'ai.err.quota':'Google says the free limit is reached. Try again later.', 'ai.err.config':'Google rejected the request. Check the key and model name in dashboard/js/config.js.',
    'ai.err.busy':'The AI service is busy. Try again in a few minutes.', 'ai.err.slow':'The AI took too long to answer. Try again in a few minutes.', 'ai.err.offline':'Could not reach the AI. Check the internet connection.',
    'ai.err.badanswer':'The AI gave an unclear answer.', 'ai.err.minute':'Too many questions at once. Wait a minute and try again.',
    'alerts.subtitle':'Every problem the dashboard saw. Press one to see what to do.', 'alerts.all':'All', 'alerts.active':'Active', 'alerts.resolved':'Resolved',
    'alerts.none':'No problems recorded.', 'alerts.noneActive':'No active problems.', 'alerts.low':'{name} too low', 'alerts.high':'{name} too high',
    'alerts.soFar':'Started {start}, {length} so far', 'alerts.lasted':'{start} to {end}, lasted {length}',
    'alerts.noData':'Started {start}, no data since {end}', 'alerts.cut':'Started {start}, data stopped at {end}', 'alerts.unknownEnd':'End unknown',
    'alerts.worst.low':'Lowest', 'alerts.worst.high':'Highest', 'alerts.nextTime':'What to do if it happens again',
    'time.short':'less than 1 min', 'time.h':'h', 'time.min':'min',
    'hist.subtitle':'Readings are saved only while this dashboard is open, in this browser, for the last 24 hours.', 'hist.h1':'1 hour', 'hist.h6':'6 hours', 'hist.h24':'24 hours',
    'hist.reading':'Reading', 'hist.critical':'Critical limit', 'hist.gap':'A gap in the line means no data.', 'hist.empty':'No saved readings for this tank yet.',
    'hist.noValue':'No readings.', 'hist.toxicAmmonia':'Toxic ammonia', 'hist.lowest':'Lowest', 'hist.average':'Average', 'hist.highest':'Highest', 'hist.table':'Show the numbers as a table', 'hist.time':'Time',
    'device.subtitle':"Power, connectivity, and hardware info for Tank 1's sensor box.", 'device.powerStatus':'Power Status', 'device.battery':'Battery 82%',
    'device.solarCharging':'☀️ Solar Charging', 'device.good':'Good', 'device.connStatus':'Connectivity Status', 'device.wifiConnected':'WiFi Connected',
    'device.signalStrength':'Signal Strength: <b>Strong</b>', 'device.dataCurrent':'Data is current', 'device.lastReboot':'Last Reboot',
    'device.deviceInfo':'Device Information', 'device.deviceId':'Device ID', 'device.firmware':'Firmware Version', 'device.deviceModel':'Device Model',
    'device.deviceModelValue':'AquaYield Box Pro', 'device.installedOn':'Installed On', 'device.location':'Location', 'device.locationValue':'Farm – North Pond',
    'tanks.subtitle':'Manage and monitor all active aquaculture systems.', 'tanks.addTank':'Add Tank', 'tanks.lastUpdated':'Last updated:',
    'tanks.online':'Online', 'tanks.offline':'Offline', 'tanks.health':'Health', 'tanks.temp':'Temp', 'tanks.do':'DO', 'tanks.viewDetails':'View Details ›',
    'reports.subtitle':'Generate and view automated water quality reports.', 'reports.newReport':'New Report',
    'reports.tabRecent':'Recent Reports', 'reports.tabScheduled':'Scheduled', 'reports.tabArchived':'Archived', 'reports.loadMore':'Load More Reports',
    'reports.scheduleReport':'Schedule Report', 'reports.reportType':'Report Type', 'reports.comprehensive':'Comprehensive Water Quality',
    'reports.feedingSummary':'Feeding Summary', 'reports.alertsSummary':'Alerts Summary', 'reports.frequency':'Frequency', 'reports.weekly':'Weekly',
    'reports.daily':'Daily', 'reports.monthly':'Monthly', 'reports.recipients':'Recipients (Emails)', 'reports.saveSetup':'Save Setup',
    'reports.storageUsed':'Storage Used', 'reports.quota':'24% of 5GB Quota', 'reports.view':'View', 'reports.pdf':'↓ PDF', 'reports.csv':'↓ CSV',
    'settings.subtitle':'Manage your account, alerts, and app preferences.',
    'help.subtitle':'Reach the AquaYield team or browse quick answers.',
    'help.text':'Have a question about your readings, an alert, or your device? Our support team typically replies within a few hours.', 'help.browseFaq':'Browse FAQ',
  },
  ar: {
    'nav.dashboard':'لوحة التحكم', 'nav.ai':'اقتراحات الذكاء الاصطناعي', 'nav.alerts':'التنبيهات', 'nav.history':'السجل والاتجاهات',
    'nav.device':'حالة الجهاز', 'nav.tanks':'الخزانات', 'nav.reports':'التقارير', 'nav.settings':'الإعدادات', 'nav.help':'المساعدة والدعم',
    'sidebar.helpText':'هل تحتاج مساعدة؟ نحن هنا من أجلك.', 'sidebar.contactSupport':'تواصل مع الدعم',
    'topbar.tank1':'الخزان 1', 'topbar.tank2':'الخزان 2', 'topbar.tank3':'الخزان 3',
    'topbar.chooseTank':'اختر الخزان', 'topbar.online':'متصل', 'topbar.offline':'غير متصل', 'dash.oldData':'لا توجد بيانات من صندوق المستشعرات منذ {time}. الأرقام أدناه قديمة. افحص الخزان بنفسك.', 'topbar.userName':'مزارع الأحياء المائية',
    'tab.home':'الرئيسية', 'tab.ai':'الذكاء', 'tab.alerts':'التنبيهات', 'tab.history':'السجل', 'tab.more':'المزيد', 'tab.close':'إغلاق',
    'dash.title':'لوحة التحكم', 'dash.subtitle':'جميع خزاناتك، والمشاكل أولًا.',
    'dash.readings':'قراءات {tank}', 'dash.lastReading':'آخر قراءة {time}', 'dash.safe':'النطاق الآمن', 'dash.whatToDo':'ماذا تفعل', 'dash.allAdvice':'كل النصائح',
    'dash.allSafe':'جميع القراءات آمنة.', 'dash.moreProblems':'مشاكل أخرى: {n}',
    'dash.noDataYet':'لا توجد بيانات من هذا الخزان بعد.', 'dash.noDataSince':'لا توجد بيانات منذ {time}.', 'dash.lastWasCritical':'كانت آخر قراءة حرجة.',
    'dash.offlineStep':'افحص الخزان بنفسك، ثم صندوق المستشعرات والكهرباء.',
    'level.ok':'آمن', 'level.low':'منخفض', 'level.high':'مرتفع', 'level.veryLow':'منخفض جدًا', 'level.veryHigh':'مرتفع جدًا', 'level.old':'قديمة',
    'trend.up':'في ارتفاع', 'trend.down':'في انخفاض',
    'dash.recentAlerts':'أحدث التنبيهات', 'dash.quickOverview':'نظرة سريعة',
    'dash.avgDo':'متوسط الأكسجين الذائب (اليوم)', 'dash.avgPh':'متوسط الأس الهيدروجيني (اليوم)', 'dash.avgTemp':'متوسط درجة حرارة الماء',
    'dash.toxicPart':'الجزء السام', 'dash.toxicUnknown':'يتطلب الحموضة والحرارة والملوحة',
    'ai.subtitle':'خبير أسماك الباراموندي لخزاناتك. هو يقترح وأنت تقرر.', 'ai.ask':'اسأل خبير الأسماك', 'ai.askBtn':'اسأل',
    'ai.placeholder':'اسأل عن خزاناتك أو أسماكك أو الماء…', 'ai.summaryBtn':'الملخص اليومي', 'ai.logTitle':'الإجابات والتنبيهات',
    'ai.adviceTitle':'نصائح لكل خزان', 'ai.adviceTimes':'آخر تحديث {time}. النصيحة التالية {next}.', 'ai.status':'حالة الخزان', 'ai.tankSafe':'لا توجد مشاكل الآن',
    'ai.dangerTitle':'خطر: تصرّف الآن', 'ai.dangerOk':'فهمت', 'ai.dangerCleared':'لم يعد هذا الخزان في حالة حرجة.', 'ai.retry':'حاول مرة أخرى',
    'ai.usedToday':'استخدام الذكاء الاصطناعي اليوم:', 'ai.use.alert':'تنبيهات', 'ai.use.question':'أسئلة', 'ai.use.advice':'نصائح الخزانات', 'ai.use.summary':'ملخص',
    'ai.level.safe':'آمن', 'ai.level.warning':'تحذير', 'ai.level.critical':'حرج', 'ai.level.unknown':'غير معروف', 'ai.wholeFarm':'المزرعة كاملة',
    'ai.problem':'ما المشكلة', 'ai.cause':'السبب المحتمل', 'ai.reason':'لماذا', 'ai.actions':'ماذا تفعل الآن', 'ai.recheck':'أعد الفحص', 'ai.firstStep':'الخطوة الأولى',
    'ai.kind.alert':'تم رصد مشكلة', 'ai.kind.summary':'الملخص اليومي', 'ai.source.ai':'ذكاء اصطناعي', 'ai.source.builtin':'خطوات مدمجة',
    'ai.thinking':'الذكاء الاصطناعي يحلل…', 'ai.empty':'لا توجد إجابات بعد.', 'ai.noDevice':'بانتظار القراءات المباشرة.',
    'ai.outOfScope':'يمكنني المساعدة فقط في أسماكك وخزاناتك ومائك.',
    'ai.err.nokey':'لا يوجد مفتاح. أضف مفتاح Gemini إلى الملف dashboard/js/config.js.', 'ai.err.limit':'انتهى الحد اليومي لهذا الاستخدام. يتجدد عند منتصف الليل بتوقيت المحيط الهادئ.',
    'ai.err.quota':'تم بلوغ الحد المجاني من Google. حاول لاحقًا.', 'ai.err.config':'رفضت Google الطلب. تحقق من المفتاح واسم النموذج في dashboard/js/config.js.',
    'ai.err.busy':'الخدمة مشغولة. حاول بعد بضع دقائق.', 'ai.err.slow':'استغرق الذكاء الاصطناعي وقتًا طويلًا. حاول بعد بضع دقائق.', 'ai.err.offline':'تعذر الوصول إلى الذكاء الاصطناعي. تحقق من الإنترنت.',
    'ai.err.badanswer':'إجابة الذكاء الاصطناعي غير واضحة.', 'ai.err.minute':'أسئلة كثيرة في وقت واحد. انتظر دقيقة ثم حاول.',
    'alerts.subtitle':'كل مشكلة رصدتها لوحة التحكم. اضغط على أي منها لترى ماذا تفعل.', 'alerts.all':'الكل', 'alerts.active':'نشطة', 'alerts.resolved':'انتهت',
    'alerts.none':'لا توجد مشاكل مسجلة.', 'alerts.noneActive':'لا توجد مشاكل نشطة.', 'alerts.low':'{name} أقل من الحد الآمن', 'alerts.high':'{name} أعلى من الحد الآمن',
    'alerts.soFar':'بدأت {start}، منذ {length}', 'alerts.lasted':'من {start} إلى {end}، استمرت {length}',
    'alerts.noData':'بدأت {start}، لا بيانات منذ {end}', 'alerts.cut':'بدأت {start}، توقفت البيانات {end}', 'alerts.unknownEnd':'النهاية غير معروفة',
    'alerts.worst.low':'أدنى قراءة', 'alerts.worst.high':'أعلى قراءة', 'alerts.nextTime':'ماذا تفعل إذا تكررت',
    'time.short':'أقل من دقيقة', 'time.h':'س', 'time.min':'د',
    'hist.subtitle':'تُحفظ القراءات فقط أثناء فتح لوحة التحكم، في هذا المتصفح، لآخر 24 ساعة.', 'hist.h1':'ساعة', 'hist.h6':'6 ساعات', 'hist.h24':'24 ساعة',
    'hist.reading':'القراءة', 'hist.critical':'الحد الحرج', 'hist.gap':'الفراغ في الخط يعني عدم وجود بيانات.', 'hist.empty':'لا توجد قراءات محفوظة لهذا الخزان بعد.',
    'hist.noValue':'لا توجد قراءات.', 'hist.toxicAmmonia':'الأمونيا السامة', 'hist.lowest':'الأدنى', 'hist.average':'المتوسط', 'hist.highest':'الأعلى', 'hist.table':'عرض الأرقام في جدول', 'hist.time':'الوقت',
    'device.subtitle':'معلومات الطاقة والاتصال والعتاد لصندوق مستشعرات الخزان 1.', 'device.powerStatus':'حالة الطاقة', 'device.battery':'البطارية 82٪',
    'device.solarCharging':'☀️ شحن بالطاقة الشمسية', 'device.good':'جيد', 'device.connStatus':'حالة الاتصال', 'device.wifiConnected':'متصل بشبكة WiFi',
    'device.signalStrength':'قوة الإشارة: <b>قوية</b>', 'device.dataCurrent':'البيانات محدّثة', 'device.lastReboot':'آخر إعادة تشغيل',
    'device.deviceInfo':'معلومات الجهاز', 'device.deviceId':'معرّف الجهاز', 'device.firmware':'إصدار البرنامج الثابت', 'device.deviceModel':'طراز الجهاز',
    'device.deviceModelValue':'AquaYield Box Pro', 'device.installedOn':'تاريخ التركيب', 'device.location':'الموقع', 'device.locationValue':'المزرعة – البركة الشمالية',
    'tanks.subtitle':'إدارة ومراقبة جميع أنظمة تربية الأحياء المائية النشطة.', 'tanks.addTank':'إضافة خزان', 'tanks.lastUpdated':'آخر تحديث:',
    'tanks.online':'متصل', 'tanks.offline':'غير متصل', 'tanks.health':'الحالة', 'tanks.temp':'الحرارة', 'tanks.do':'الأكسجين الذائب', 'tanks.viewDetails':'‹ عرض التفاصيل',
    'reports.subtitle':'إنشاء وعرض تقارير جودة المياه التلقائية.', 'reports.newReport':'تقرير جديد',
    'reports.tabRecent':'التقارير الأخيرة', 'reports.tabScheduled':'المجدولة', 'reports.tabArchived':'المؤرشفة', 'reports.loadMore':'تحميل المزيد من التقارير',
    'reports.scheduleReport':'جدولة تقرير', 'reports.reportType':'نوع التقرير', 'reports.comprehensive':'جودة مياه شاملة',
    'reports.feedingSummary':'ملخص التغذية', 'reports.alertsSummary':'ملخص التنبيهات', 'reports.frequency':'التكرار', 'reports.weekly':'أسبوعي',
    'reports.daily':'يومي', 'reports.monthly':'شهري', 'reports.recipients':'المستلمون (البريد الإلكتروني)', 'reports.saveSetup':'حفظ الإعداد',
    'reports.storageUsed':'التخزين المستخدم', 'reports.quota':'24٪ من حصة 5 جيجابايت', 'reports.view':'عرض', 'reports.pdf':'↓ PDF', 'reports.csv':'↓ CSV',
    'settings.subtitle':'إدارة حسابك والتنبيهات وتفضيلات التطبيق.',
    'help.subtitle':'تواصل مع فريق AquaYield أو تصفّح الأسئلة الشائعة.',
    'help.text':'هل لديك سؤال حول قراءاتك أو تنبيه أو جهازك؟ عادةً ما يرد فريق الدعم خلال بضع ساعات.', 'help.browseFaq':'تصفّح الأسئلة الشائعة',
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
  renderHistory();
  renderTanks();
  renderReports();
  renderSettings();
  if(typeof renderAiPanels === 'function') renderAiPanels();   // ai-assistant.js loads after this file
  try{ localStorage.setItem('__aquayield_lang__', lang); }catch(e){}
}

document.getElementById('langToggle').addEventListener('click', ()=>{
  applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
});

/* ---------------- data ---------------- */
/* Units, safe ranges and gauge scales come from shared/water-quality.js.
   "pos" is the gauge marker position (0-100), or null when it can't be placed. */
const params = [
  {key:'do',         name:'Dissolved Oxygen (DO)', nameAr:'الأكسجين الذائب (DO)', icon:'drop', color:'#3b7dd8'},
  {key:'ph',         name:'pH', nameAr:'الأس الهيدروجيني (pH)', icon:'flask', color:'#7a5cff'},
  {key:'temp',       name:'Temperature', nameAr:'درجة الحرارة', icon:'therm', color:'#e04338'},
  {key:'ammonia',    name:'Total Ammonia', nameAr:'الأمونيا الكلية', icon:'vial', color:'#a05cff'},
  {key:'turb',       name:'Turbidity (Cloudiness)', nameAr:'العكارة', icon:'waves', color:'#12b3c9'},
  {key:'salinity',   name:'Salinity', nameAr:'الملوحة', icon:'salinity', color:'#d68910'},
  {key:'waterlevel', name:'Water Level', nameAr:'مستوى الماء', icon:'waterlevel', color:'#1a9c72'},
];

/* Filled by applyReading(). Until a tank sends data it is offline and shows no numbers. */
const NO_DATA = { online:false, offline:true, health:'--', temp:'--', do:'--', warn:false };
const tanks = [
  {id:1, name:'Tank 1', nameAr:'الخزان 1'},
  {id:2, name:'Tank 2', nameAr:'الخزان 2'},
  {id:3, name:'Tank 3', nameAr:'الخزان 3'},
].map(t => Object.assign(t, NO_DATA, { updated:'--', updatedAr:'--' }));

const reports = [
  {type:'pdf', name:'Weekly Water Quality Summary', nameAr:'ملخص أسبوعي لجودة المياه', meta:'Oct 15 – Oct 21, 2023 · 2.4 MB', metaAr:'15 أكتوبر – 21 أكتوبر 2023 · 2.4 م.بايت', tag:'System Generated', tagAr:'تم إنشاؤه تلقائيًا', action:'PDF'},
  {type:'csv', name:'Sensor Data Export – Tank 1', nameAr:'تصدير بيانات المستشعر – الخزان 1', meta:'Oct 01 – Oct 15, 2023 · 156 KB', metaAr:'01 أكتوبر – 15 أكتوبر 2023 · 156 ك.بايت', tag:'Manual Export', tagAr:'تصدير يدوي', action:'CSV'},
  {type:'pdf', name:'Monthly Health Assessment', nameAr:'تقييم صحي شهري', meta:'September 2023 · 4.1 MB', metaAr:'سبتمبر 2023 · 4.1 م.بايت', tag:'System Generated', tagAr:'تم إنشاؤه تلقائيًا', action:'PDF'},
];

const settings = [
  {icon:'<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/>', title:'Profile Settings', titleAr:'إعدادات الملف الشخصي', sub:'Manage your profile information', subAr:'إدارة معلومات ملفك الشخصي'},
  {icon:'<path d="M6 8a6 6 0 0 1 12 0c0 4.5 1.5 6 1.5 6h-15S6 12.5 6 8Z"/><path d="M10.5 20a1.7 1.7 0 0 0 3 0"/>', title:'Notification Settings', titleAr:'إعدادات الإشعارات', sub:'Manage push & SMS preferences', subAr:'إدارة تفضيلات الإشعارات والرسائل النصية'},
  {icon:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>', title:'Alert Preferences', titleAr:'تفضيلات التنبيهات', sub:'Set alert thresholds & rules', subAr:'تحديد حدود وقواعد التنبيهات'},
  {icon:'<path d="M3 6h18M3 12h18M3 18h12"/>', title:'Units', titleAr:'وحدات القياس', sub:'Choose measurement units', subAr:'اختر وحدات القياس'},
  {icon:'<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', title:'Account & Security', titleAr:'الحساب والأمان', sub:'Manage password and security', subAr:'إدارة كلمة المرور والأمان'},
  {icon:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9Z"/>', title:'Language', titleAr:'اللغة', sub:'English', subAr:'العربية'},
  {icon:'<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>', title:'About AquaYield', titleAr:'حول AquaYield', sub:'Version 1.2.3', subAr:'الإصدار 1.2.3'},
];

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
        <div class="param-icon" style="background:${p.color}22; color:${p.color};">${icon(p.icon)}</div>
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

function renderTanks(){
  document.getElementById('tanksGrid').innerHTML = tanks.map(t=>`
    <div class="card tank-card ${t.offline?'offline':''}">
      <div class="tank-card-top">
        <div class="tank-card-id">
          <div class="tank-avatar ${t.offline?'off':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg></div>
          <div>
            <div class="tank-name">${T(t,'name')}</div>
            <div class="tank-updated">${txt('tanks.lastUpdated')} ${T(t,'updated')}</div>
          </div>
        </div>
        <span class="status-pill" style="${t.online? '' : 'background:var(--ink-100); color:var(--ink-500);'}">
          <span class="dot" style="${t.online? '' : 'background:var(--ink-400);'}"></span> ${t.online? txt('tanks.online') : txt('tanks.offline')}
        </span>
      </div>
      <div class="tank-stats">
        <div class="tank-stat"><div class="l">${txt('tanks.health')}</div><div class="v ${t.warn?'warn':(t.offline?'':'good')}">${healthLabel(t.health)}</div></div>
        <div class="tank-stat"><div class="l">${txt('tanks.temp')}</div><div class="v ${t.warn?'warn':''}">${t.temp}</div></div>
        <div class="tank-stat"><div class="l">${txt('tanks.do')}</div><div class="v">${t.do}</div></div>
      </div>
      <div class="tank-card-foot"><a href="#">${txt('tanks.viewDetails')}</a></div>
    </div>
  `).join('');
}

function renderReports(){
  document.getElementById('reportsList').innerHTML = reports.map(r=>`
    <div class="report-item">
      <div class="report-icon ${r.type==='csv'?'csv':''}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>
      </div>
      <div>
        <p class="report-name">${T(r,'name')}</p>
        <p class="report-meta">${T(r,'meta')}</p>
        <span class="report-tag">${T(r,'tag')}</span>
      </div>
      <div class="report-actions">
        ${r.action==='PDF' ? `<button class="btn-secondary">${txt('reports.view')}</button><button class="btn-secondary">${txt('reports.pdf')}</button>` : `<button class="btn-secondary">${txt('reports.csv')}</button>`}
      </div>
    </div>
  `).join('');
}

function renderSettings(){
  document.getElementById('settingsList').innerHTML = settings.map(s=>`
    <div class="settings-item">
      <div class="settings-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${s.icon}</svg></div>
      <div><p class="settings-title">${T(s,'title')}</p><p class="settings-sub">${T(s,'sub')}</p></div>
      <div class="settings-right">${currentLang==='ar' ? '‹' : '›'}</div>
    </div>
  `).join('');
}

/* ---------------- nav / interactivity ---------------- */
/* Phone menu: the same pages as the sidebar, with its icons. */
const TABS = { dashboard:'tab.home', ai:'tab.ai', alerts:'tab.alerts', history:'tab.history' };
const MORE_PAGES = ['tanks', 'device', 'reports', 'settings', 'help'];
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
  renderHistory();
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

document.querySelectorAll('.tabs').forEach(tabgroup=>{
  tabgroup.addEventListener('click', e=>{
    const btn = e.target.closest('button'); if(!btn) return;
    tabgroup.querySelectorAll('button').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
  });
});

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
  silent.forEach(t => {
    liveTanks.delete(t.id);
    const time = clockTime(lastReadingAt[t.id]);
    Object.assign(t, NO_DATA, { updated: `Today, ${time}`, updatedAr: `اليوم، ${time}` });
  });
  if(!liveTanks.size) setSyncConnected(false);
  renderConnection();
  renderParams();
  renderAlertsPage();
  renderHistory();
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
  logReading(tankId, readings);
  checkAlerts(tankId, readings);

  // keep the Tanks overview + tank cards in sync regardless of which tank is on screen
  const t = tanks.find(x => x.id === tankId);
  if(t){
    const worstThisTank = WaterQuality.worst(readings);
    t.online = true; t.offline = false; t.updated = 'Just now'; t.updatedAr = 'الآن';
    if(readingParams.temp !== undefined) t.temp = readingParams.temp.toFixed(1) + ' °C';
    if(readingParams.do !== undefined) t.do = readingParams.do.toFixed(1) + ' mg/L';
    t.health = worstThisTank === 'crit' ? 'Critical' : worstThisTank === 'warn' ? 'Warning' : 'Good';
    t.warn = worstThisTank !== 'ok';
  }

  // only touch the visible params/gauges when this reading is for the tank currently on screen
  if(tankId === selectedTankId){
    showTankReadings(tankId);
    renderParams();
    renderConnection();
    renderHistory();
  }
  if(typeof renderTankOverview === 'function') wasOffline ? renderAiPanels() : renderTankOverview();   // a reading can arrive before that file has loaded
  renderAlertsPage();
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
  renderHistory();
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
renderReports();
renderSettings();

let savedLang = 'en';
try{ savedLang = localStorage.getItem('__aquayield_lang__') || 'en'; }catch(e){}
if(savedLang === 'ar') applyLanguage('ar');
