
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
    'topbar.online':'Online', 'topbar.offline':'Offline', 'dash.oldData':'No data from the sensor box since {time}. The numbers below are old. Check the tank yourself.', 'topbar.syncWaiting':'Waiting for device sim…', 'topbar.syncLinked':'Live-synced with device sim', 'topbar.userName':'Aqua Farmer',
    'dash.title':'Dashboard', 'dash.subtitle':'Live overview of Tank 1.', 'dash.overallHealth':'Overall Tank Health',
    'dash.lastUpdated':'Last Updated', 'dash.deviceStatus':'Device Status', 'dash.liveParams':'Live Water Parameters',
    'dash.recentAlerts':'Recent Alerts', 'dash.viewAll':'View All', 'dash.quickOverview':'Quick Overview',
    'dash.avgDo':'Average DO (Today)', 'dash.avgPh':'Average pH (Today)', 'dash.avgTemp':'Water Temp (Avg)',
    'dash.healthGood':'All parameters are in safe range.', 'dash.healthAttention':'Attention needed on {tank} — check flagged parameters below.',
    'dash.healthNoData':'No live readings for {tank}.',
    'dash.safe':'Safe', 'dash.toxicPart':'Toxic part', 'dash.toxicUnknown':'needs pH, temperature and salinity',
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
    'alerts.subtitle':'Manage notifications and system anomalies.', 'alerts.all':'All Alerts', 'alerts.active':'Active', 'alerts.resolved':'Resolved', 'alerts.filter':'Filter',
    'alerts.critical':'Critical', 'alerts.warning':'Warning', 'alerts.info':'Info', 'alerts.none':'No alerts.',
    'hist.subtitle':'Analyze water quality parameters over time.', 'hist.last30':'Last 30 Days', 'hist.last7':'Last 7 Days', 'hist.last90':'Last 90 Days',
    'hist.exportData':'Export Data', 'hist.parameters':'Parameters', 'hist.ammonia':'Total Ammonia', 'hist.do':'Dissolved Oxygen', 'hist.temp':'Temperature', 'hist.ph':'pH Level',
    'hist.chartType':'Chart Type', 'hist.line':'Line', 'hist.bar':'Bar', 'hist.ammoniaTrends':'Total Ammonia Trends', 'hist.optimalRange':'The safe level depends on pH, temperature and salinity',
    'hist.average':'Average', 'hist.minimum':'Minimum', 'hist.maximum':'Maximum', 'hist.stdDev':'Std. Dev',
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
    'topbar.online':'متصل', 'topbar.offline':'غير متصل', 'dash.oldData':'لا توجد بيانات من صندوق المستشعرات منذ {time}. الأرقام أدناه قديمة. افحص الخزان بنفسك.', 'topbar.syncWaiting':'بانتظار محاكي الجهاز…', 'topbar.syncLinked':'مزامنة مباشرة مع محاكي الجهاز', 'topbar.userName':'مزارع الأحياء المائية',
    'dash.title':'لوحة التحكم', 'dash.subtitle':'نظرة مباشرة على الخزان 1.', 'dash.overallHealth':'الحالة العامة للخزان',
    'dash.lastUpdated':'آخر تحديث', 'dash.deviceStatus':'حالة الجهاز', 'dash.liveParams':'معايير المياه المباشرة',
    'dash.recentAlerts':'أحدث التنبيهات', 'dash.viewAll':'عرض الكل', 'dash.quickOverview':'نظرة سريعة',
    'dash.avgDo':'متوسط الأكسجين الذائب (اليوم)', 'dash.avgPh':'متوسط الأس الهيدروجيني (اليوم)', 'dash.avgTemp':'متوسط درجة حرارة الماء',
    'dash.healthGood':'جميع المعايير ضمن النطاق الآمن.', 'dash.healthAttention':'يلزم الانتباه في {tank} — تحقق من المعايير المُعلَّمة أدناه.',
    'dash.healthNoData':'لا توجد قراءات مباشرة لـ {tank}.',
    'dash.safe':'الآمن', 'dash.toxicPart':'الجزء السام', 'dash.toxicUnknown':'يتطلب الحموضة والحرارة والملوحة',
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
    'alerts.subtitle':'إدارة الإشعارات وحالات الشذوذ في النظام.', 'alerts.all':'كل التنبيهات', 'alerts.active':'نشطة', 'alerts.resolved':'تم حلّها', 'alerts.filter':'تصفية',
    'alerts.critical':'حرج', 'alerts.warning':'تحذير', 'alerts.info':'معلومة', 'alerts.none':'لا توجد تنبيهات.',
    'hist.subtitle':'تحليل معايير جودة المياه عبر الزمن.', 'hist.last30':'آخر 30 يومًا', 'hist.last7':'آخر 7 أيام', 'hist.last90':'آخر 90 يومًا',
    'hist.exportData':'تصدير البيانات', 'hist.parameters':'المعايير', 'hist.ammonia':'الأمونيا الكلية', 'hist.do':'الأكسجين الذائب', 'hist.temp':'درجة الحرارة', 'hist.ph':'مستوى الأس الهيدروجيني',
    'hist.chartType':'نوع الرسم البياني', 'hist.line':'خطي', 'hist.bar':'أعمدة', 'hist.ammoniaTrends':'اتجاهات الأمونيا الكلية', 'hist.optimalRange':'يعتمد المستوى الآمن على الحموضة والحرارة والملوحة',
    'hist.average':'المتوسط', 'hist.minimum':'الحد الأدنى', 'hist.maximum':'الحد الأقصى', 'hist.stdDev':'الانحراف المعياري',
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

  setSyncConnected(syncConnected);
  renderConnection();
  updateTankHeading();
  updateHealthCard(selectedTankId);
  renderParams();
  renderAlertsPage(document.querySelector('#alertSeg button.active')?.dataset.filter || 'all');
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

const alerts = [];   // filled by pushAlert() from live readings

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
function severityColors(sev){
  return sev === 'critical' ? {bg:'var(--red-100)', fg:'var(--red-600)'} :
         sev === 'warning' ? {bg:'var(--amber-100)', fg:'var(--amber-600)'} :
         {bg:'#e6efff', fg:'var(--blue-500)'};
}
function alertIconSvg(sev){
  if(sev==='critical') return '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>';
  if(sev==='warning') return '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>';
  return '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>';
}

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

function renderParams(){
  const grid = document.getElementById('paramsGrid');
  const readings = readingsByTank[selectedTankId] || {};
  grid.innerHTML = params.map(p => {
    const l = WaterQuality.LIMITS[p.key];
    const sev = WaterQuality.severity(p.key, readings);
    const cls = sev === 'crit' ? 'is-critical' : sev === 'warn' ? 'is-warning' : '';
    const toxic = p.key === 'ammonia'
      ? `<div class="param-note">${txt('dash.toxicPart')}: <b dir="ltr">${toxicAmmoniaText(readings) || ''}</b>${toxicAmmoniaText(readings) ? '' : txt('dash.toxicUnknown')}</div>`
      : '';
    return `
    <div class="card param-card ${cls}" data-key="${p.key}">
      <span class="live-flag">LIVE</span>
      <div class="param-top">
        <div class="param-icon" style="background:${p.color}22; color:${p.color};">${icon(p.icon)}</div>
        <div class="param-name">${T(p,'name')}</div>
      </div>
      <div class="param-value">${p.value}<span class="unit">${p.value === '--' ? '' : l.unit}</span></div>
      ${toxic}
      <div class="gauge-track" style="background:${gaugeGradient(l)};">
        ${p.pos === null ? '' : `<div class="gauge-marker" style="left:${p.pos}%;"></div>`}
      </div>
      <div class="gauge-range"><span>${txt('dash.safe')}${p.key === 'ammonia' ? ' (' + txt('dash.toxicPart') + ')' : ''}</span><span dir="ltr">${safeRangeText(p.key)}</span></div>
    </div>`;
  }).join('');
}
function flashParamCard(key){
  const card = document.querySelector(`.param-card[data-key="${key}"]`);
  if(!card) return;
  card.classList.add('flash');
  setTimeout(()=> card.classList.remove('flash'), 900);
}

function renderAlertsPage(filter='all'){
  const active = alerts.filter(a=>a.active).length;
  document.querySelector('.nav-badge').textContent = active;
  document.querySelector('.nav-badge').hidden = !active;
  document.querySelector('.icon-btn .ping').hidden = !active;
  document.querySelector('#alertSeg [data-filter="all"] .count').textContent = alerts.length;
  document.querySelector('#alertSeg [data-filter="active"] .count').textContent = active;
  let list = alerts;
  if(filter === 'active') list = alerts.filter(a=>a.active);
  if(filter === 'resolved') list = alerts.filter(a=>!a.active);
  document.getElementById('alertsList').innerHTML = list.map(a=>{
    const label = a.sev==='critical'? txt('alerts.critical') : a.sev==='warning'? txt('alerts.warning') : txt('alerts.info');
    return `<div class="alert-item ${a.sev}">
      <div class="row-icon" style="background:${severityColors(a.sev).bg}; color:${severityColors(a.sev).fg}; width:34px;height:34px;">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${alertIconSvg(a.sev)}</svg>
      </div>
      <div class="body">
        <p class="row-title">${T(a,'title')}</p>
        <p class="row-sub">${T(a,'sub')}</p>
      </div>
      <div class="alert-meta">
        <span class="badge ${a.sev}">${label}</span>
        <span class="row-time">${T(a,'time')}</span>
      </div>
    </div>`;
  }).join('') || `<p class="ai-note" style="padding:16px 20px;">${txt('alerts.none')}</p>`;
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
function goTo(page){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('page-'+page)?.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active', n.dataset.page===page));
  window.scrollTo({top:0, behavior:'smooth'});
}
document.querySelectorAll('.nav-item').forEach(n=>n.addEventListener('click', ()=>goTo(n.dataset.page)));
document.querySelectorAll('[data-page-link]').forEach(n=>n.addEventListener('click', e=>{e.preventDefault(); goTo(n.dataset.pageLink);}));

document.getElementById('alertSeg').addEventListener('click', e=>{
  const btn = e.target.closest('button'); if(!btn) return;
  document.querySelectorAll('#alertSeg button').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  renderAlertsPage(btn.dataset.filter);
});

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

let alertUid = 1000;
const alertState = {}; // `${tankId}:${key}` -> 'ok' | 'warn' | 'crit'
const paramNames = { do:'Dissolved Oxygen', ph:'pH', temp:'Temperature', ammonia:'Ammonia', turb:'Turbidity', salinity:'Salinity', waterlevel:'Water Level' };
const paramNamesAr = { do:'الأكسجين الذائب', ph:'الحموضة', temp:'درجة الحرارة', ammonia:'الأمونيا', turb:'العكارة', salinity:'الملوحة', waterlevel:'مستوى الماء' };

function setSyncConnected(v){
  if(syncConnected !== v) logEvent(v ? 'Device simulator connected' : 'Device simulator disconnected');
  syncConnected = v;
  const pill = document.getElementById('syncPill');
  const text = document.getElementById('syncPillText');
  pill.classList.toggle('linked', v);
  text.textContent = v ? txt('topbar.syncLinked') : txt('topbar.syncWaiting');
}

/* Says whether the tank on screen is sending data, and warns when its numbers are old. */
function renderConnection(){
  const online = liveTanks.has(selectedTankId), last = lastReadingAt[selectedTankId];
  const label = txt(online ? 'topbar.online' : 'topbar.offline');
  document.getElementById('onlinePill').classList.toggle('off', !online);
  document.getElementById('onlinePillText').textContent = label;
  const device = document.getElementById('deviceOnline');
  device.classList.toggle('online', online);
  device.textContent = label;
  const old = !online && last !== undefined, note = document.getElementById('oldDataNote');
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
  updateHealthCard(selectedTankId);
  renderTanks();
  if(typeof renderAiPanels === 'function') renderAiPanels();
}
setInterval(checkConnection, 1000);

function updateHealthCard(tankId){
  const t = tanks.find(x => x.id === tankId);
  if(!t) return;
  const valueEl = document.querySelector('.health-value');
  const subEl = document.querySelector('.health-sub');
  const iconWrap = document.querySelector('.health-icon');
  if(!valueEl) return;
  const metaVal = document.querySelector('.meta-value');
  if(metaVal) metaVal.textContent = T(t,'updated');
  const colorMap = { '--':['var(--ink-500)','var(--ink-100)'], Good:['var(--green-600)','var(--green-100)'], Warning:['var(--amber-600)','var(--amber-100)'], Critical:['var(--red-600)','var(--red-100)'] };
  const [fg,bg] = colorMap[t.health] || colorMap.Good;
  valueEl.textContent = healthLabel(t.health);
  valueEl.style.color = fg;
  if(iconWrap){ iconWrap.style.background = bg; const svg = iconWrap.querySelector('svg'); if(svg) svg.style.color = fg; }
  if(subEl){
    if(t.health === 'Good') subEl.textContent = txt('dash.healthGood');
    else if(t.health === '--') subEl.textContent = txt('dash.healthNoData').replace('{tank}', T(t,'name'));
    else subEl.textContent = txt('dash.healthAttention').replace('{tank}', T(t,'name').split(' - ')[0]);
  }
}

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
function alertTime(){
  const time = clockTime(Date.now());
  return { time: `Today, ${time}`, timeAr: `اليوم، ${time}` };
}
function pushAlert(sev, tankId, text){
  alerts.unshift(Object.assign({ sev, active:true, _uid: alertUid++ }, text, alertTime()));
  if(alerts.length > 40) alerts.length = 40;
  logEvent(`New ${sev} alert — ${text.title}: ${text.sub}`, tankId);
}
/* Marks every active alert with this title resolved; returns whether there was one. */
function resolveAlert(title){
  const open = alerts.filter(x => x.title === title && x.active);
  open.forEach(a => { a.active = false; });
  return open.length > 0;
}

function applyReading(tankId, readingParams){
  const tankName = (TANK_NAME_BY_ID[tankId] || `Tank ${tankId}`);
  const before = readingsByTank[tankId] || {};
  const readings = Object.assign({}, before, readingParams);
  readingsByTank[tankId] = readings;
  const wasOffline = !liveTanks.has(tankId);
  liveTanks.add(tankId);
  lastReadingAt[tankId] = Date.now();
  setSyncConnected(true);
  if(wasOffline){
    renderConnection();
    if(typeof renderAiPanels === 'function') renderAiPanels();   // a reading can arrive before that file has loaded
  }
  recordHistory(tankId, readings);

  // check every parameter: a pH or temperature change alone can make ammonia toxic
  Object.keys(paramByKey).forEach(key=>{
    const sev = WaterQuality.severity(key, readings);
    if(sev === null) return;
    const unit = WaterQuality.LIMITS[key].unit;
    const valueText = key === 'ammonia'
      ? `Toxic ammonia is ${toxicAmmoniaText(readings)} (total ${WaterQuality.format(key, readings[key])} ${unit}, pH ${WaterQuality.format('ph', readings.ph)})`
      : `${paramNames[key]} reading is ${WaterQuality.format(key, readings[key])}${unit ? ' ' + unit : ''}`;
    const valueTextAr = key === 'ammonia'
      ? `الأمونيا السامة ${toxicAmmoniaText(readings)} (الكلية ${WaterQuality.format(key, readings[key])} ${unit})`
      : `قراءة ${paramNamesAr[key]}: ${WaterQuality.format(key, readings[key])}${unit ? ' ' + unit : ''}`;

    const stateKey = tankId + ':' + key;
    const prevSev = alertState[stateKey] || 'ok';
    const label = paramNames[key] || key;
    const titleFor = dir => `${dir} ${label}${tankId!==1 ? ' — '+tankName.split(' - ')[0] : ''}`;
    const isLow = WaterQuality.judged(key, readings) < WaterQuality.LIMITS[key].safeMin;
    const alertTitle = titleFor(isLow ? 'Low' : 'High');
    // a reading can jump straight from too low to too high (or back)
    const flipped = sev !== 'ok' && prevSev !== 'ok' && resolveAlert(titleFor(isLow ? 'High' : 'Low'));

    if(sev !== 'ok' && (prevSev === 'ok' || flipped)){
      pushAlert(sev === 'crit' ? 'critical' : 'warning', tankId, {
        title: alertTitle, sub: valueText, subAr: valueTextAr,
        titleAr: `${isLow ? 'انخفاض' : 'ارتفاع'} ${paramNamesAr[key]}${tankId!==1 ? ' — '+TANK_NAME_BY_ID_AR[tankId] : ''}`,
      });
    } else if(sev === 'ok' && prevSev !== 'ok'){
      // a safe value no longer says which side it was on, so clear both
      ['Low','High'].map(titleFor).forEach(title => {
        if(resolveAlert(title)) logEvent(`Resolved — ${title} back to normal`, tankId);
      });
    } else if(sev !== 'ok' && sev !== prevSev){
      // e.g. warn -> crit or crit -> warn: update the open alert and tell the AI
      const open = alerts.find(a => a.title === alertTitle && a.active);
      if(open) Object.assign(open, { sev: sev === 'crit' ? 'critical' : 'warning', sub: valueText, subAr: valueTextAr }, alertTime());
      logEvent(`${label} severity changed ${prevSev} → ${sev} (${valueText})`, tankId);
    }
    alertState[stateKey] = sev;
  });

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
      updateHealthCard(tankId);
    Object.keys(readingParams).filter(key => readings[key] !== before[key]).forEach(key => flashParamCard(key));
  }
  // the alerts list covers every tank
  renderAlertsPage(document.querySelector('#alertSeg button.active')?.dataset.filter || 'all');
  renderTanks();
}

const TANK_NAME_BY_ID = { 1:'Tank 1', 2:'Tank 2', 3:'Tank 3' };
const TANK_NAME_BY_ID_AR = { 1:'الخزان 1', 2:'الخزان 2', 3:'الخزان 3' };

function updateTankHeading(){
  const head = document.querySelector('#page-dashboard .page-head p');
  if(!head) return;
  const ar = currentLang === 'ar';
  const name = (ar ? TANK_NAME_BY_ID_AR : TANK_NAME_BY_ID)[selectedTankId] || 'Tank '+selectedTankId;
  head.textContent = `${ar ? 'نظرة مباشرة على' : 'Live overview of'} ${name}.`;
}

function switchSelectedTank(tankId, opts={}){
  selectedTankId = tankId;
  updateTankHeading();
  showTankReadings(tankId);
  renderConnection();
  updateHealthCard(tankId);
  renderParams();
  renderAlertsPage();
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
      document.getElementById('tankPicker').selectedIndex = msg.tank - 1;
      switchSelectedTank(msg.tank, { silent:true });
    }
  } else if(msg.type === 'requestState'){
    AquaLink.send({ type:'pong' });
  }
});

// ask the simulation (if already open) to push its current readings immediately
AquaLink.send({ type:'requestState' });

/* init */
renderConnection();
updateHealthCard(selectedTankId);
renderParams();
renderAlertsPage();
renderTanks();
renderReports();
renderSettings();

let savedLang = 'en';
try{ savedLang = localStorage.getItem('__aquayield_lang__') || 'en'; }catch(e){}
if(savedLang === 'ar') applyLanguage('ar');
