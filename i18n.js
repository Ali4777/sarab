/* Sarab | سراب — الترجمة (عربي / English). تُستخدم في النافذة ولوحة التحكم والخلفية. */
const GB_I18N = {
  ar: {
    appName: 'سراب', appSub: 'حاجب إعلانات لا تراه المواقع',
    // النافذة
    blockedHere: 'محجوب في هذه الصفحة', trackersHere: 'متعقّبون محجوبون',
    protOn: 'الحماية مفعّلة على هذا الموقع', protOff: 'الحماية متوقفة على هذا الموقع', protSched: 'متوقفة الآن حسب الجدول',
    caughtHere: 'تم اصطياده هنا', attemptsHere: 'محاولات كشف فشلت', levelHere: 'مستوى التخفي',
    todayLine: 'اليوم: {0} إعلان • {1} متعقّب • {2} نافذة',
    pick: '🎯 إخفاء عنصر يدويًا', clearCustom: 'إلغاء العناصر المخفية يدويًا',
    openLog: '📋 سجل الاكتشافات', openDash: '📊 لوحة التحكم', report: '🚨 تم اكتشافي هنا',
    reportHint: 'إذا ظهرت رسالة كشف ولم يلتقطها سراب: اضغط الزر ثم اختر الرسالة.',
    focusOn: '⚡ وضع "أنا مستعجل"', focusOff: '⚡ إلغاء وضع "أنا مستعجل"', focusRemember: 'دائمًا لهذا الموقع',
    whoTracks: 'من يتعقّبك هنا؟', noTrackers: 'لم يُحجب أي متعقّب في هذه الصفحة.',
    unsupported: 'صفحة غير مدعومة', reloading: 'جارٍ إعادة تحميل الصفحة…', reloadRetry: 'أعد تحميل الصفحة ثم حاول مرة أخرى.',
    pickerTip: 'اضغط على العنصر المراد إخفاؤه — Esc للإلغاء',
    updateBanner: 'تحديث جديد متوفر: {0}', updateGet: 'تنزيل',

    // اللوحة — التنقّل
    navOverview: 'نظرة عامة', navLog: 'سجل الاكتشافات', navLists: 'قوائم الحجب', navPrivacy: 'الخصوصية والمزايا',
    navSites: 'المواقع', navSchedule: 'الجدولة', navBackup: 'النسخ الاحتياطي', navAbout: 'حول والتحديثات',
    welcomeTitle: 'أهلًا بك في سراب 👋', welcomeText: 'سراب يعمل الآن. قوائم الحجب العالمية تُحمَّل في الخلفية خلال دقيقة، وبعدها تتحدّث تلقائيًا كل يوم.',

    // نظرة عامة
    kToday: 'اليوم', kMonth: 'هذا الشهر', kTotal: 'منذ التثبيت',
    sAds: 'إعلانات', sTrackers: 'متعقّبون', sPopups: 'نوافذ منبثقة', sCookies: 'نوافذ كوكيز رُفضت',
    sData: 'بيانات وفّرتها (تقديري)', sTime: 'وقت وفّرته (تقديري)',
    chartTitle: 'آخر 14 يومًا', chartAds: 'إعلانات', chartTrackers: 'متعقّبون', tableView: 'عرض كجدول', chartView: 'عرض كرسم',
    topSites: 'أكثر المواقع إعلانات وتعقّبًا', topDomains: 'أكثر الجهات المحجوبة', thDomain: 'الجهة', thCount: 'العدد', thDay: 'اليوم',
    clearStats: 'تصفير الإحصائيات', confirmClearStats: 'تصفير كل الإحصائيات؟', noData: 'لا توجد بيانات بعد — تصفّح قليلًا وارجع 🙂',
    unitMB: 'م.ب', unitGB: 'ج.ب', unitKB: 'ك.ب', unitMin: 'دقيقة', unitHr: 'ساعة', unitSec: 'ثانية',

    // السجل
    logTitle: 'سجل الاكتشافات — متى ومن أين تم اصطياد سراب',
    cCaught: 'تم اصطياده (إجمالي)', cAttempt: 'محاولات كشف فشلت', c24: 'آخر 24 ساعة', cLearned: 'قواعد تعلّمها تلقائيًا',
    fAll: 'الكل', fCaught: 'تم اصطياده فقط', fAttempt: 'محاولات الكشف فقط', searchPh: 'بحث باسم الموقع…',
    export: '⬇️ تصدير CSV', clearLog: 'مسح السجل', confirmClear: 'مسح كل السجل؟ (القواعد المتعلَّمة تبقى)',
    thTime: 'الوقت', thSite: 'الموقع', thUrl: 'الرابط', thResult: 'النتيجة', thMethod: 'طريقة الكشف', thDetail: 'التفاصيل',
    thAction: 'الإجراء التلقائي', thLevelAfter: 'المستوى بعدها', resCaught: 'تم اصطياده', resAttempt: 'محاولة فشلت',
    emptyLog: 'لا توجد سجلات بعد 👻', sitesTitle: 'المواقع التي اصطادته ومستوى التخفي لكل موقع',
    levelsHint: 'المستوى 1: عادي — 2: إخفاء مسبق للنوافذ المتعلَّمة وتحييد سكربتات المكافحة — 3: تخفٍّ كامل (الإعلانات تُحمَّل فعليًا ثم تُخفى شكليًا، فلا يجد الموقع أي طلب فاشل)',
    thCatches: 'مرات الاصطياد', thLevel: 'المستوى', thLearned: 'قواعد متعلَّمة', thAnti: 'سكربتات مكافحة محيّدة', thLast: 'آخر تغيير',
    reset: 'إعادة ضبط', noSites: 'لم يصطده أي موقع حتى الآن',

    // القوائم
    listsIntro: 'قوائم مجتمعية يحدّثها خبراء الحجب يوميًا. يحوّلها سراب إلى قواعد حجب وإخفاء، ويحدّثها تلقائيًا كل يوم.',
    listsSummary: '{0} قاعدة نشطة • {1} دومين محجوب', listsTrunc: '(تم الوصول للحد الأقصى من القواعد)',
    updateNow: '🔄 تحديث القوائم الآن', updating: 'جارٍ التحديث…', thList: 'القائمة', thType: 'النوع', thRules: 'القواعد', thUpdated: 'آخر تحديث', thStatus: 'الحالة',
    catAds: 'إعلانات', catTrackers: 'متعقّبون', catAnti: 'مكافحة الكشف', catCookie: 'كوكيز',
    stOk: 'جاهزة ✓', stNever: 'لم تُحمَّل بعد', stOffFeature: 'متوقفة (الميزة معطّلة)',
    addListTitle: 'إضافة قائمة خاصة', addListPh: 'رابط القائمة https://…', addListName: 'الاسم (اختياري)', add: 'إضافة', remove: 'حذف',

    // الخصوصية والمزايا
    privIntro: 'فعّل أو أوقف أي ميزة. التغيير يُطبَّق فورًا على الصفحات الجديدة.',
    fTrackers: 'حجب المتعقّبين', fTrackersD: 'يمنع أدوات التحليل والتتبّع (Google Analytics، Facebook Pixel، Hotjar…) ويعرض من يتعقّبك في كل موقع.',
    fFingerprint: 'الحماية من بصمة المتصفح', fFingerprintD: 'يضيف ضجيجًا غير مرئي لقراءات Canvas وWebGL والصوت، فيرى كل موقع بصمة مختلفة ولا يمكن ربط زياراتك.',
    fCookies: 'رفض نوافذ الكوكيز تلقائيًا', fCookiesD: 'يضغط "رفض" بدلًا عنك في نوافذ الموافقة، ويخفي النوافذ التي لا تحتوي زر رفض.',
    fPopups: 'منع النوافذ المنبثقة الدعائية', fPopupsD: 'يمنع النوافذ التي تفتح بدون نقرة منك، ويغلق التبويبات الدعائية التي تفتح عند النقر.',
    fVideo: 'تخطي إعلانات الفيديو', fVideoD: 'يسرّع ويتخطى إعلانات الفيديو قبل المقاطع في يوتيوب والمشغّلات الأخرى.',
    fNotify: 'تنبيه فوري عند الاصطياد', fNotifyD: 'إشعار على سطح المكتب عندما يكتشف موقع وجود الحاجب.',
    fLearn: 'التعلّم التلقائي', fLearnD: 'يتعلّم من كل اصطياد: يخفي النافذة مسبقًا، ويحيّد سكربت المكافحة، ويرفع مستوى التخفي.',
    fUpdate: 'فحص تحديثات سراب', fUpdateD: 'يتحقق من GitHub مرتين يوميًا وينبّهك عند صدور نسخة جديدة.',

    // المواقع
    sitesPaused: 'مواقع أوقفت الحماية فيها', sitesFocus: 'مواقع وضع "أنا مستعجل" الدائم', none: 'لا يوجد',
    resume: 'إعادة التفعيل',

    // الجدولة
    schedIntro: 'أوقف الحماية تلقائيًا على موقع في أوقات محددة — مثلًا لدعم موقع تحبه بعرض إعلاناته في المساء.',
    schedSite: 'الموقع (مثل kooora.com)', schedFrom: 'من', schedTo: 'إلى', schedDays: 'الأيام', schedAdd: 'إضافة جدول', schedEmpty: 'لا توجد جداول.',
    schedActive: 'نشط الآن', schedIdle: 'غير نشط', everyDay: 'كل يوم',
    days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],

    // النسخ الاحتياطي
    backupIntro: 'انقل إعداداتك والقواعد التي تعلّمها سراب إلى جهاز آخر (مثل جهاز البيت وجهاز الدوام).',
    exportBtn: '⬇️ تصدير نسخة احتياطية', includeLog: 'تضمين السجل والإحصائيات', importBtn: '⬆️ استيراد نسخة',
    modeMerge: 'دمج مع الحالي', modeReplace: 'استبدال الحالي', importOk: 'تم الاستيراد بنجاح ✓', importErr: 'الملف غير صالح.',

    // حول
    aboutText: 'سراب: حاجب إعلانات يخدع أدوات الكشف — يرى الموقع "سرابًا" من إعلانات تحمّلت بنجاح، بينما لم يتحمّل شيء.',
    version: 'الإصدار', checkNow: 'فحص التحديثات الآن', upToDate: 'لديك أحدث نسخة ✓', updAvail: 'نسخة جديدة متوفرة: {0}',
    noRelease: 'لم يُنشر أي إصدار على GitHub بعد.', updErr: 'تعذّر الاتصال بـ GitHub.', lastCheck: 'آخر فحص: {0}', howUpdate: 'لتثبيت التحديث: نزّل الملف، فك الضغط فوق المجلد الحالي، ثم اضغط ↻ Reload في صفحة الإضافات.',
    repo: 'صفحة المشروع على GitHub',

    // أنواع الاكتشاف والإجراءات
    k_wall_removed: 'نافذة تطلب إيقاف الحاجب', k_notice: 'رسالة داخل الصفحة تطلب إيقاف الحاجب', k_anti_script: 'سكربت مكافحة حاجب',
    k_detector_lib: 'مكتبة كشف (FuckAdBlock/BlockAdBlock)', k_bait_probe: 'فحص عنصر طُعم', k_manual: 'بلاغ يدوي منك',
    a_learn: 'تعلّم قاعدة إخفاء: {0}', a_anti: 'تحييد سكربت المكافحة: {0}', a_level: 'رفع مستوى التخفي إلى {0}',
    nTitle: 'تم اصطياد سراب في {0}', nClick: 'اضغط لإعادة تحميل الصفحة بالإعدادات الجديدة.',
    updTitle: 'سراب {0} متوفر', updMsg: 'اضغط لفتح صفحة التحديث.',
    notify: 'تنبيه فوري عند الاصطياد', autoLearn: 'التعلّم التلقائي',
    // التصيّد وتويتش
    fPhishing: 'الحماية من مواقع التصيّد والاحتيال', fPhishingD: 'يمنع فتح مواقع التصيّد (صفحات دخول وبنوك مزيّفة) والمواقع التي تنشر برمجيات خبيثة، ويعرض صفحة تحذير. القوائم تتحدّث يوميًا.',
    fTwitch: 'حجب إعلانات تويتش', fTwitchD: 'يحجب الإعلانات المدموجة داخل بث تويتش: يبدّل لنسخة بلا إعلان من نفس البث، أو يحذف مقاطع الإعلان.',
    sPhishing: 'مواقع تصيّد مُنعت', catPhishing: 'تصيّد وبرمجيات خبيثة', listsPhish: '• {0} موقع خطير محجوب',
    bTitle: 'تحذير: موقع خطير', bText: 'منع سراب فتح هذه الصفحة لأنها مدرجة في قوائم مواقع التصيّد أو البرمجيات الخبيثة.',
    bWhy1: 'قد تحاول سرقة كلمات المرور أو بيانات البطاقة والحساب البنكي.', bWhy2: 'قد تقلّد موقعًا معروفًا (بنك، بريد، متجر، شركة توصيل).', bWhy3: 'لا تُدخل أي بيانات فيها حتى لو بدت مألوفة.',
    bBack: '⬅️ الرجوع للأمان', bProceed: 'أعرف المخاطر — المتابعة على مسؤوليتي', bConfirm: 'هل أنت متأكد من فتح {0}؟ سيُسمح به حتى إغلاق المتصفح.',
    bUnknown: '(رابط غير معروف)', bBy: 'حماية سراب من التصيّد',
    fClean: 'تنظيف الروابط', fCleanD: 'يحذف أكواد التتبّع من الروابط تلقائيًا (utm_ وfbclid وgclid…) فتصير الروابط نظيفة وقصيرة ولا تكشف من أين أتيت.',
    fAnnoy: 'حجب الإزعاجات', fAnnoyD: 'يمنع طلبات "اسمح بالإشعارات"، ونوافذ "اشترك في النشرة"، والفيديو العائم، وشرائط "افتح في التطبيق"، مع قائمة Fanboy للإزعاجات.',
    fChat: 'إخفاء أزرار الدردشة العائمة', fChatD: 'يخفي فقاعات الدعم والدردشة (Intercom، Tawk، Zendesk…). اتركه متوقفًا إذا كنت تحتاج التواصل مع الدعم.',
    sCleaned: 'روابط نُظّفت', sAnnoy: 'إزعاجات مُنعت', catAnnoy: 'إزعاجات',
    usTitle: '⚡ فعّل "Allow User Scripts" لأقوى حماية من كشف الحاجب',
    usText: 'السكربتات المضادة تعمل الآن بالطريقة الاحتياطية وقد تتأخر عن بعض المواقع. فعّل خيار "Allow User Scripts" في صفحة تفاصيل سراب لتعمل قبل أي سكربت للموقع.',
    usBtn: 'فتح صفحة تفاصيل سراب', usOk: '✓ السكربتات المضادة تعمل بالطريقة الأقوى',
    shareBtn: '📤 مشاركة القواعد المتعلَّمة', shareTitle: 'مشاركة القواعد مع مستخدمي سراب',
    shareText: 'هذه القواعد التي تعلّمها سراب بعد ما اكتشفته المواقع. شاركها لتُضاف لقائمة تخفّي سراب فيستفيد منها الجميع. لا تحتوي أي بيانات شخصية.',
    shareCopy: 'نسخ', shareSend: 'إرسال عبر GitHub', shareCopied: 'تم النسخ ✓', shareEmpty: 'لا توجد قواعد متعلَّمة بعد.', shareClose: 'إغلاق',
    shareLong: 'القواعد طويلة: نسختها لك، الصقها في خانة القواعد بصفحة GitHub.',
    storeUpdates: 'التحديثات تتم تلقائيًا من متجر Chrome.'
  },
  en: {
    appName: 'Sarab', appSub: 'The ad blocker sites can’t see',
    blockedHere: 'Blocked on this page', trackersHere: 'Trackers blocked',
    protOn: 'Protection is ON for this site', protOff: 'Protection is OFF for this site', protSched: 'Paused now by schedule',
    caughtHere: 'Detected here', attemptsHere: 'Failed detection attempts', levelHere: 'Stealth level',
    todayLine: 'Today: {0} ads • {1} trackers • {2} popups',
    pick: '🎯 Hide an element manually', clearCustom: 'Remove manually hidden elements',
    openLog: '📋 Detection log', openDash: '📊 Dashboard', report: '🚨 I was detected here',
    reportHint: 'If a detection message appears and Sarab missed it: click this, then select the message.',
    focusOn: '⚡ “I’m in a hurry” mode', focusOff: '⚡ Exit “I’m in a hurry” mode', focusRemember: 'Always for this site',
    whoTracks: 'Who tracks you here?', noTrackers: 'No trackers blocked on this page.',
    unsupported: 'Unsupported page', reloading: 'Reloading the page…', reloadRetry: 'Reload the page and try again.',
    pickerTip: 'Click the element to hide — Esc to cancel',
    updateBanner: 'New update available: {0}', updateGet: 'Download',

    navOverview: 'Overview', navLog: 'Detection log', navLists: 'Filter lists', navPrivacy: 'Privacy & features',
    navSites: 'Sites', navSchedule: 'Schedule', navBackup: 'Backup', navAbout: 'About & updates',
    welcomeTitle: 'Welcome to Sarab 👋', welcomeText: 'Sarab is running. Global filter lists are downloading in the background (about a minute) and will update automatically every day.',

    kToday: 'Today', kMonth: 'This month', kTotal: 'Since install',
    sAds: 'Ads', sTrackers: 'Trackers', sPopups: 'Popups', sCookies: 'Cookie banners rejected',
    sData: 'Data saved (estimate)', sTime: 'Time saved (estimate)',
    chartTitle: 'Last 14 days', chartAds: 'Ads', chartTrackers: 'Trackers', tableView: 'Show as table', chartView: 'Show as chart',
    topSites: 'Sites with the most ads & tracking', topDomains: 'Most blocked sources', thDomain: 'Source', thCount: 'Count', thDay: 'Day',
    clearStats: 'Reset statistics', confirmClearStats: 'Reset all statistics?', noData: 'No data yet — browse a bit and come back 🙂',
    unitMB: 'MB', unitGB: 'GB', unitKB: 'KB', unitMin: 'min', unitHr: 'h', unitSec: 's',

    logTitle: 'Detection log — when and where Sarab was detected',
    cCaught: 'Detected (total)', cAttempt: 'Failed detection attempts', c24: 'Last 24 hours', cLearned: 'Auto-learned rules',
    fAll: 'All', fCaught: 'Detections only', fAttempt: 'Attempts only', searchPh: 'Search by site…',
    export: '⬇️ Export CSV', clearLog: 'Clear log', confirmClear: 'Clear the whole log? (Learned rules are kept)',
    thTime: 'Time', thSite: 'Site', thUrl: 'URL', thResult: 'Result', thMethod: 'Detection method', thDetail: 'Details',
    thAction: 'Automatic action', thLevelAfter: 'Level after', resCaught: 'Detected', resAttempt: 'Attempt failed',
    emptyLog: 'No entries yet 👻', sitesTitle: 'Sites that detected it, and the stealth level for each',
    levelsHint: 'Level 1: normal — 2: learned popups are hidden in advance and anti-adblock scripts are neutralized — 3: full stealth (ads actually load, then are hidden visually, so the site sees no failed request)',
    thCatches: 'Detections', thLevel: 'Level', thLearned: 'Learned rules', thAnti: 'Neutralized anti-adblock scripts', thLast: 'Last change',
    reset: 'Reset', noSites: 'No site has detected it yet',

    listsIntro: 'Community lists maintained daily by blocking experts. Sarab converts them into blocking and hiding rules and refreshes them automatically every day.',
    listsSummary: '{0} active rules • {1} blocked domains', listsTrunc: '(rule limit reached)',
    updateNow: '🔄 Update lists now', updating: 'Updating…', thList: 'List', thType: 'Type', thRules: 'Rules', thUpdated: 'Last update', thStatus: 'Status',
    catAds: 'Ads', catTrackers: 'Trackers', catAnti: 'Anti-detection', catCookie: 'Cookies',
    stOk: 'Ready ✓', stNever: 'Not downloaded yet', stOffFeature: 'Off (feature disabled)',
    addListTitle: 'Add a custom list', addListPh: 'List URL https://…', addListName: 'Name (optional)', add: 'Add', remove: 'Remove',

    privIntro: 'Turn any feature on or off. Changes apply immediately to new pages.',
    fTrackers: 'Block trackers', fTrackersD: 'Stops analytics and tracking tools (Google Analytics, Facebook Pixel, Hotjar…) and shows who tracks you on each site.',
    fFingerprint: 'Fingerprint protection', fFingerprintD: 'Adds invisible noise to Canvas, WebGL and audio readings, so every site sees a different fingerprint and your visits can’t be linked.',
    fCookies: 'Auto-reject cookie banners', fCookiesD: 'Clicks “Reject” for you on consent popups, and hides banners that have no reject button.',
    fPopups: 'Block ad popups', fPopupsD: 'Blocks windows opened without your click, and closes ad tabs that open when you click.',
    fVideo: 'Skip video ads', fVideoD: 'Fast-forwards and skips pre-roll video ads on YouTube and other players.',
    fNotify: 'Instant alert when detected', fNotifyD: 'Desktop notification when a site detects the blocker.',
    fLearn: 'Auto-learning', fLearnD: 'Learns from every detection: hides the popup in advance, neutralizes the anti-adblock script, raises the stealth level.',
    fUpdate: 'Check for Sarab updates', fUpdateD: 'Checks GitHub twice a day and alerts you when a new version is out.',

    sitesPaused: 'Sites where protection is off', sitesFocus: 'Sites with permanent “I’m in a hurry” mode', none: 'None',
    resume: 'Turn back on',

    schedIntro: 'Pause protection automatically on a site at set times — e.g. support a site you like by showing its ads in the evening.',
    schedSite: 'Site (e.g. kooora.com)', schedFrom: 'From', schedTo: 'To', schedDays: 'Days', schedAdd: 'Add schedule', schedEmpty: 'No schedules.',
    schedActive: 'Active now', schedIdle: 'Inactive', everyDay: 'Every day',
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],

    backupIntro: 'Move your settings and everything Sarab learned to another computer (e.g. home and work).',
    exportBtn: '⬇️ Export backup', includeLog: 'Include log and statistics', importBtn: '⬆️ Import backup',
    modeMerge: 'Merge with current', modeReplace: 'Replace current', importOk: 'Imported successfully ✓', importErr: 'Invalid file.',

    aboutText: 'Sarab (“mirage”): an ad blocker that fools detection tools — the site sees a mirage of ads that loaded fine, while nothing actually did.',
    version: 'Version', checkNow: 'Check for updates now', upToDate: 'You have the latest version ✓', updAvail: 'New version available: {0}',
    noRelease: 'No release has been published on GitHub yet.', updErr: 'Could not reach GitHub.', lastCheck: 'Last check: {0}', howUpdate: 'To install: download the file, unzip it over the current folder, then click ↻ Reload on the extensions page.',
    repo: 'Project page on GitHub',

    k_wall_removed: 'Popup asking to disable the ad blocker', k_notice: 'In-page message asking to disable the ad blocker', k_anti_script: 'Anti-adblock script',
    k_detector_lib: 'Detection library (FuckAdBlock/BlockAdBlock)', k_bait_probe: 'Bait element check', k_manual: 'Manual report by you',
    a_learn: 'Learned hide rule: {0}', a_anti: 'Neutralized anti-adblock script: {0}', a_level: 'Raised stealth level to {0}',
    nTitle: 'Sarab was detected on {0}', nClick: 'Click to reload the page with the new settings.',
    updTitle: 'Sarab {0} is available', updMsg: 'Click to open the update page.',
    notify: 'Instant alert when detected', autoLearn: 'Auto-learning',
    fPhishing: 'Phishing & scam protection', fPhishingD: 'Stops phishing sites (fake login and bank pages) and malware-spreading sites from opening, and shows a warning page. Lists update daily.',
    fTwitch: 'Block Twitch ads', fTwitchD: 'Blocks ads stitched into the Twitch stream: switches to an ad-free copy of the same stream, or removes the ad segments.',
    sPhishing: 'Phishing sites stopped', catPhishing: 'Phishing & malware', listsPhish: '• {0} dangerous sites blocked',
    bTitle: 'Warning: dangerous site', bText: 'Sarab stopped this page because it is listed as a phishing or malware site.',
    bWhy1: 'It may try to steal passwords, card details or bank logins.', bWhy2: 'It may imitate a well-known site (bank, email, store, delivery company).', bWhy3: 'Don’t enter any information there, even if it looks familiar.',
    bBack: '⬅️ Back to safety', bProceed: 'I understand the risk — continue anyway', bConfirm: 'Are you sure you want to open {0}? It will be allowed until you close the browser.',
    bUnknown: '(unknown address)', bBy: 'Sarab phishing protection',
    fClean: 'Clean URLs', fCleanD: 'Removes tracking codes from links automatically (utm_, fbclid, gclid…) so links stay short and clean and don’t reveal where you came from.',
    fAnnoy: 'Block annoyances', fAnnoyD: 'Stops “allow notifications” prompts, “subscribe to our newsletter” popups, floating videos and “open in app” banners, plus Fanboy’s Annoyance List.',
    fChat: 'Hide floating chat buttons', fChatD: 'Hides support/chat bubbles (Intercom, Tawk, Zendesk…). Leave it off if you need to contact support.',
    sCleaned: 'Links cleaned', sAnnoy: 'Annoyances blocked', catAnnoy: 'Annoyances',
    usTitle: '⚡ Turn on “Allow User Scripts” for the strongest anti-detection',
    usText: 'Anti-detection scriptlets are running in fallback mode and may be too late for some sites. Turn on “Allow User Scripts” on Sarab’s details page so they run before any site script.',
    usBtn: 'Open Sarab’s details page', usOk: '✓ Anti-detection scriptlets run in the strongest mode',
    shareBtn: '📤 Share learned rules', shareTitle: 'Share rules with Sarab users',
    shareText: 'These are the rules Sarab learned after sites detected it. Share them so they’re added to the Sarab stealth list for everyone. No personal data is included.',
    shareCopy: 'Copy', shareSend: 'Send via GitHub', shareCopied: 'Copied ✓', shareEmpty: 'No learned rules yet.', shareClose: 'Close',
    shareLong: 'The rules are long: they were copied for you — paste them into the Rules box on GitHub.',
    storeUpdates: 'Updates are installed automatically by the Chrome Web Store.'
  }
};

const gbDefaultLang = () => ((chrome.i18n.getUILanguage() || 'en').toLowerCase().startsWith('ar') ? 'ar' : 'en');
async function gbGetLang() {
  const { settings = {} } = await chrome.storage.local.get('settings');
  return settings.lang === 'ar' || settings.lang === 'en' ? settings.lang : gbDefaultLang();
}
function gbT(lang, key, ...args) {
  const s = (GB_I18N[lang] && GB_I18N[lang][key]) ?? GB_I18N.en[key] ?? key;
  return typeof s === 'string' ? s.replace(/\{(\d)\}/g, (_, i) => args[i] ?? '') : s;
}
function gbAction(lang, a) { return typeof a === 'string' ? a : gbT(lang, a.k, a.v); }
function gbApply(lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = gbT(lang, el.dataset.i18n);
  for (const el of document.querySelectorAll('[data-i18n-ph]')) el.placeholder = gbT(lang, el.dataset.i18nPh);
  for (const el of document.querySelectorAll('[data-i18n-title]')) el.title = gbT(lang, el.dataset.i18nTitle);
  const sel = document.getElementById('lang');
  if (sel) sel.value = lang;
}
function gbFmtTime(lang, t) {
  return new Date(t).toLocaleString(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
}
function gbFmtNum(lang, n) { return Number(n || 0).toLocaleString(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US'); }
