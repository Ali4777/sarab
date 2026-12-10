/* Sarab | سراب — الخلفية
   - قواعد الشبكة: القائمة البيضاء، الجدولة، التخفي الكامل، سكربتات المكافحة المتعلَّمة، قوائم الحجب العالمية
   - تسجيل السكربتات حسب الإعدادات (بصمة المتصفح، النوافذ المنبثقة، الكوكيز)
   - سجل الاكتشافات + التعلّم التلقائي
   - الإحصائيات، تتبّع المتعقّبين لكل تبويب، إغلاق النوافذ الدعائية
   - تحديث القوائم يوميًا، فحص تحديثات Sarab من GitHub، النسخ الاحتياطي */
importScripts('i18n.js', 'lib/filters.js', 'lib/scriptlets.js');

const ALLOW_RULE_ID = 1000;   // إيقاف الحماية (يدوي + الجدول)
const STEALTH_RULE_ID = 1001; // المستوى 3
const ANTI_RULE_ID = 1002;    // سكربتات مكافحة متعلَّمة
const PHISH_ALLOW_ID = 1003;  // "المتابعة على مسؤوليتي" لموقع تصيّد (لهذه الجلسة فقط)
const TEST_BLOCK_ID = 1004;   // مواقع اختبار الحاجبات: حجب حقيقي بدون تمويه
const MALWARE_TEST_ID = 1005; // دومينات اختبار البرمجيات الخبيثة المعروفة
/* مواقع اختبار الحاجبات: هدفها قياس الحجب لا منعك، فنوقف التمويه عليها حتى ترى النتيجة الحقيقية.
   (مواقع كشف الحاجب مثل blockadblock تبقى بالتمويه الكامل) */
const TEST_SITES = ['windscribe.com', 'adblock-tester.com', 'd3ward.github.io', 'canyoublockit.com', 'addtester.pages.dev',
  'blockyoutest.com', 'testpages.adblockplus.org', 'coveryourtracks.eff.org', 'toolz.d3ward.com', 'adblock.turtlecute.org'];
const MALWARE_TEST_HOSTS = ['malware.wicar.org', 'wicar.org'];
const CLEAN_RULE_ID = 1006;   // تنظيف الروابط من أكواد التتبّع
/* أكواد التتبّع في الروابط. القائمة نفسها تُستخدم في الشرط والحذف، فلا يحدث تحويل متكرر */
const TRACK_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'utm_name', 'utm_cid',
  'utm_reader', 'utm_referrer', 'utm_social', 'utm_social-type', 'utm_brand', 'utm_place', 'utm_pubreferrer', 'utm_swu', 'utm_viz_id',
  'fbclid', 'gclid', 'gclsrc', 'dclid', 'gbraid', 'wbraid', 'msclkid', 'mc_cid', 'mc_eid', 'yclid', '_hsenc', '_hsmi', '__hssc',
  '__hstc', '__hsfp', 'hsCtaTracking', 'igshid', 'igsh', 'twclid', 'ttclid', 'li_fat_id', 'mkt_tok', 'oly_anon_id', 'oly_enc_id',
  'vero_id', 'vero_conv', 'rb_clickid', 'wickedid', '_openstat', 'srsltid', '_gl', 'epik', 'ScCid', 'irclickid', 'sc_channel'];
const reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Chrome يحدّ كل Regex بـ2KB بعد الترجمة، فنقسم الأكواد على عدة قواعد صغيرة (كل قاعدة تحذف القائمة كاملة)
const TRACK_REGEXES = [];
for (let i = 0; i < TRACK_PARAMS.length; i += 6) TRACK_REGEXES.push('[?&](' + TRACK_PARAMS.slice(i, i + 6).map(reEsc).join('|') + ')=');
/* إزعاجات ثابتة: شرائط "افتح في التطبيق" ونوافذ الدردشة العائمة */
const APP_BANNER_CSS = ['.smartbanner', '#smartbanner', '.smart-banner', '#smart-banner', '.branch-banner', '#branch-banner-iframe',
  '.adjust-smart-banner__wrapper', '.mobile-app-banner', '#mobile-app-banner', '.app-download-banner', '.open-in-app-banner',
  '[data-testid="app-download-banner"]', '.smartappbanner', '#smartAppBanner'];
const CHAT_CSS = ['#intercom-container', '.intercom-lightweight-app', '.intercom-launcher', '#hubspot-messages-iframe-container',
  '#drift-widget', '#drift-frame-controller', '#drift-frame-chat', '.crisp-client', '#tidio-chat', '#tidio-chat-iframe',
  '.zsiq_floatmain', '#zsiq_float', '#chat-widget-container', '#freshworks-container', '#fc_frame', '#launcher[title*="chat" i]',
  'iframe#launcher', 'iframe[title*="chat widget" i]', '#tawkchat-container', '.tawk-min-container', '#olark-wrapper',
  '#cx_chat_bubble', '.fb_dialog.fb_dialog_advanced', '.fb-customerchat', '#gorgias-chat-container', '#chatra', '.woot-widget-holder', '.woot--bubble-holder'];
const LIST_RULE_START = 10000;
const MAX_LOG = 1000;
const UPDATE_REPO = 'Ali4777/sarab';
const EXT_ORIGIN = chrome.runtime.getURL('');
const FROM_STORE = 'update_url' in chrome.runtime.getManifest();   // مثبّت من متجر كروم → التحديث تلقائي
const norm = (h) => (h || '').toLowerCase().replace(/^www\./, '');
const CAUGHT = new Set(['wall_removed', 'notice', 'manual']);

const LIST_CATALOG = [
  { id: 'easylist', name: 'EasyList', url: 'https://easylist.to/easylist/easylist.txt', cat: 'ads', on: true },
  { id: 'liste_ar', name: 'Liste AR', url: 'https://easylist-downloads.adblockplus.org/Liste_AR.txt', cat: 'ads', on: true },
  { id: 'antiadblock', name: 'Adblock Warning Removal List', url: 'https://easylist-downloads.adblockplus.org/antiadblockfilters.txt', cat: 'anti', on: true },
  { id: 'sarab', name: 'Sarab Community (قائمة تخفّي سراب)', url: 'https://raw.githubusercontent.com/Ali4777/sarab/main/filters/sarab.txt', cat: 'anti', on: true },
  { id: 'ubo_filters', name: 'uBlock filters', url: 'https://ublockorigin.github.io/uAssets/filters/filters.txt', cat: 'anti', on: true },
  { id: 'ubo_quick', name: 'uBlock filters – Quick fixes', url: 'https://ublockorigin.github.io/uAssets/filters/quick-fixes.txt', cat: 'anti', on: true },
  { id: 'easyprivacy', name: 'EasyPrivacy', url: 'https://easylist.to/easylist/easyprivacy.txt', cat: 'trackers', on: true, feature: 'trackers' },
  { id: 'cookies', name: 'EasyList Cookie List', url: 'https://secure.fanboy.co.nz/fanboy-cookiemonster.txt', cat: 'cookie', on: true, feature: 'cookies' },
  { id: 'annoyances', name: "Fanboy's Annoyance List", url: 'https://secure.fanboy.co.nz/fanboy-annoyance.txt', cat: 'annoy', on: true, feature: 'annoyances' },
  { id: 'phishing', name: 'Phishing URL Blocklist', url: 'https://malware-filter.gitlab.io/malware-filter/phishing-filter.txt', cat: 'phishing', on: true, feature: 'phishing' },
  { id: 'urlhaus', name: 'Malicious URL Blocklist (URLhaus)', url: 'https://malware-filter.gitlab.io/malware-filter/urlhaus-filter-online.txt', cat: 'phishing', on: true, feature: 'phishing' }
];

const DEFAULT_SETTINGS = {
  notify: true, autoLearn: true, trackers: true, fingerprint: true, cookies: true, popups: true,
  videoAds: true, updateCheck: true, phishing: true, twitch: true, cleanUrls: true, annoyances: true, hideChat: false,
  schedules: [], focusSites: []
};

/* ======================= الحالة ======================= */
async function getState() {
  const d = await chrome.storage.local.get(['allowlist', 'custom', 'adaptive', 'settings']);
  return {
    allowlist: d.allowlist || [],
    custom: d.custom || {},
    adaptive: d.adaptive || {},
    settings: Object.assign({}, DEFAULT_SETTINGS, d.settings || {})
  };
}

async function getLists() {
  const { lists } = await chrome.storage.local.get('lists');
  const out = [];
  const known = new Map((lists || []).map(l => [l.id, l]));
  for (const c of LIST_CATALOG) out.push(Object.assign({ id: c.id, enabled: c.on, lastUpdate: 0, error: '', counts: null }, known.get(c.id) || {}, { name: c.name, url: c.url, cat: c.cat, feature: c.feature, builtin: true }));
  for (const l of (lists || [])) if (!LIST_CATALOG.some(c => c.id === l.id)) out.push(l);   // قوائم أضافها المستخدم
  return out;
}

/* ======================= الجدولة (فكرة 10) ======================= */
function scheduleActive(s, now = new Date()) {
  if (!s.enabled || !s.site) return false;
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const toMin = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const a = toMin(s.from), b = toMin(s.to);
  const inRange = a <= b ? (mins >= a && mins < b) : (mins >= a || mins < b);   // يدعم الفترات بعد منتصف الليل
  const dayOk = !s.days || !s.days.length || s.days.includes(a <= b || mins >= a ? day : (day + 6) % 7);
  return inRange && dayOk;
}
function effectiveAllowlist(st) {
  const sched = (st.settings.schedules || []).filter(s => scheduleActive(s)).map(s => norm(s.site));
  return [...new Set([...st.allowlist, ...sched])];
}

/* ======================= قواعد Sarab الديناميكية ======================= */
async function syncDynamicRules(st) {
  const allow = effectiveAllowlist(st);
  const add = [];
  if (allow.length) add.push({
    id: ALLOW_RULE_ID, priority: 100, action: { type: 'allowAllRequests' },
    condition: { requestDomains: allow, resourceTypes: ['main_frame', 'sub_frame'] }
  });
  const lvl3 = Object.keys(st.adaptive).filter(h => st.adaptive[h].level >= 3);
  if (lvl3.length) add.push({
    id: STEALTH_RULE_ID, priority: 50, action: { type: 'allow' },
    condition: { initiatorDomains: lvl3, resourceTypes: ['script', 'xmlhttprequest', 'image', 'ping', 'other', 'sub_frame'] }
  });
  const anti = [...new Set(Object.values(st.adaptive).flatMap(a => a.antiHosts || []))];
  if (anti.length) add.push({
    id: ANTI_RULE_ID, priority: 60, action: { type: 'redirect', redirect: { extensionPath: '/stubs/noop.js' } },
    condition: { requestDomains: anti, resourceTypes: ['script'] }
  });
  const { phishAllow = [] } = await chrome.storage.session.get('phishAllow');
  if (phishAllow.length) add.push({
    id: PHISH_ALLOW_ID, priority: 200, action: { type: 'allow' },
    condition: { requestDomains: phishAllow, resourceTypes: ['main_frame', 'sub_frame', 'script', 'xmlhttprequest', 'image', 'media', 'object', 'other', 'stylesheet', 'font', 'ping', 'websocket'] }
  });
  await loadBuiltinDomains();
  const realBlock = [...new Set([...builtinAdDomains, ...BUILTIN_TRACKERS.filter(d => !['facebook.com', 'googletagmanager.com'].includes(d))])];
  if (realBlock.length) add.push({
    id: TEST_BLOCK_ID, priority: 7, action: { type: 'block' },
    condition: { requestDomains: realBlock, initiatorDomains: TEST_SITES, resourceTypes: ['script', 'image', 'sub_frame', 'xmlhttprequest', 'ping', 'other', 'media'] }
  });
  if (st.settings.phishing) {
    add.push({ id: MALWARE_TEST_ID, priority: 150, action: { type: 'block' },
      condition: { requestDomains: MALWARE_TEST_HOSTS, resourceTypes: ['main_frame', 'sub_frame', 'script', 'xmlhttprequest', 'image', 'media', 'object', 'other'] } });
  }
  if (st.settings.cleanUrls) TRACK_REGEXES.forEach((re, i) => add.push({
    id: CLEAN_RULE_ID + i, priority: 1,
    action: { type: 'redirect', redirect: { transform: { queryTransform: { removeParams: TRACK_PARAMS } } } },
    condition: { regexFilter: re, resourceTypes: ['main_frame', 'sub_frame'], isUrlFilterCaseSensitive: true }
  }));
  // نحذف كل قواعد النظام (1000–9999) ونضيف الجديدة. إذا رفض Chrome قاعدة نحذفها وحدها ونكمل بالباقي
  const old = (await chrome.declarativeNetRequest.getDynamicRules()).filter(r => r.id >= 1000 && r.id < LIST_RULE_START).map(r => r.id);
  let rules = add;
  for (let attempt = 0; attempt < 20; attempt++) {
    try { await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: old, addRules: rules }); break; }
    catch (e) {
      const m = String(e.message || e).match(/id (\d+)/i);
      console.warn('Sarab system rule rejected', String(e.message || e));
      if (!m) break;
      rules = rules.filter(r => r.id !== Number(m[1]));
    }
  }
  try {
    await chrome.declarativeNetRequest.updateEnabledRulesets(st.settings.trackers ? { enableRulesetIds: ['trackers'] } : { disableRulesetIds: ['trackers'] });
  } catch (e) {}
}

async function registerScripts(st) {
  const allow = effectiveAllowlist(st);
  try { await chrome.scripting.unregisterContentScripts(); } catch (e) {}
  const base = { matches: ['<all_urls>'], allFrames: true, runAt: 'document_start', persistAcrossSessions: true };
  if (allow.length) base.excludeMatches = allow.flatMap(d => [`*://${d}/*`, `*://*.${d}/*`]);
  const testEx = TEST_SITES.flatMap(d => [`*://${d}/*`, `*://*.${d}/*`]);
  const scripts = [
    { id: 'sarab-stealth', js: ['content/stealth.js'], world: 'MAIN', ...base, excludeMatches: [...(base.excludeMatches || []), ...testEx] },
    { id: 'sarab-cleaner', js: ['content/cleaner.js'], css: ['content/cosmetic.css'], ...base }
  ];
  if (st.settings.fingerprint) scripts.push({ id: 'sarab-fp', js: ['content/fp.js'], world: 'MAIN', ...base });
  if (st.settings.popups) scripts.push({ id: 'sarab-popups', js: ['content/popups.js'], world: 'MAIN', ...base, allFrames: false });
  if (st.settings.cookies) scripts.push({ id: 'sarab-consent', js: ['content/consent.js'], ...base });
  if (st.settings.annoyances) scripts.push({ id: 'sarab-annoy', js: ['content/annoy.js'], world: 'MAIN', ...base, allFrames: false });
  if (st.settings.twitch && !allow.includes('twitch.tv')) {
    scripts.push({ id: 'sarab-twitch', js: ['content/twitch.js'], world: 'MAIN', matches: ['*://*.twitch.tv/*'], allFrames: true, runAt: 'document_start', persistAcrossSessions: true });
  }
  await chrome.scripting.registerContentScripts(scripts);
}

let allowCache = null;
async function getAllowCache() { if (!allowCache) allowCache = new Set(effectiveAllowlist(await getState())); return allowCache; }
async function applyAll() {
  const st = await getState();
  allowCache = new Set(effectiveAllowlist(st));
  try { await syncDynamicRules(st); } catch (e) { console.warn('Sarab rules', e); }
  try { await registerScripts(st); } catch (e) { console.warn('Sarab scripts', e); }
  await chrome.storage.session.set({ schedKey: effectiveAllowlist(st).sort().join(',') });
  await registerScriptletUserScripts();
}

/* ======================= قوائم الحجب العالمية (فكرة 1) ======================= */
let caches = null;   // { cosmetic: Map, cookieGeneric: [], popupDomains: Set, trackerDomains: Set, adDomains: Set }
const BUILTIN_TRACKERS = ['google-analytics.com', 'analytics.google.com', 'hotjar.com', 'hotjar.io', 'clarity.ms', 'mixpanel.com',
  'mxpnl.com', 'segment.com', 'segment.io', 'amplitude.com', 'fullstory.com', 'mouseflow.com', 'crazyegg.com', 'chartbeat.com',
  'chartbeat.net', 'nr-data.net', 'mc.yandex.ru', 'analytics.tiktok.com', 'analytics.twitter.com', 'ads-twitter.com',
  'px.ads.linkedin.com', 'snap.licdn.com', 'bat.bing.com', 'tr.snapchat.com', 'sc-static.net', 'heapanalytics.com', 'smartlook.com',
  'luckyorange.com', 'luckyorange.net', 'inspectlet.com', 'scorecardresearch.com', 'quantserve.com', 'permutive.com', 'id5-sync.com',
  'rlcdn.com', 'anonymised.io', 'googletagmanager.com', 'facebook.com', 'facebook.net', 'doubleverify.com', 'moatads.com'];
let builtinAdDomains = [];

async function loadBuiltinDomains() {
  if (builtinAdDomains.length) return;
  try {
    const rules = await (await fetch(chrome.runtime.getURL('rules/ads.json'))).json();
    builtinAdDomains = (rules.find(r => r.id === 10) || { condition: { requestDomains: [] } }).condition.requestDomains;
    const tr = await (await fetch(chrome.runtime.getURL('rules/trackers.json'))).json();
    for (const d of (tr.find(r => r.id === 1) || { condition: { requestDomains: [] } }).condition.requestDomains) {
      if (!BUILTIN_TRACKERS.includes(d)) BUILTIN_TRACKERS.push(d);
    }
  } catch (e) {}
}

async function enabledCompiled(st, lists) {
  const ids = lists.filter(l => l.enabled && (!l.feature || st.settings[l.feature])).map(l => l.id);
  const got = await chrome.storage.local.get(ids.map(i => 'fl_' + i));
  return ids.map(i => ({ id: i, cat: (lists.find(l => l.id === i) || {}).cat, data: got['fl_' + i] })).filter(x => x.data);
}

async function buildCaches() {
  await loadBuiltinDomains();
  const st = await getState();
  const lists = await getLists();
  const comp = await enabledCompiled(st, lists);
  const cosmetic = new Map(), exc = new Map(), scriptlets = new Map(), scriptletExc = new Map();
  let cookieGeneric = [];
  const popupDomains = new Set(), trackerDomains = new Set(BUILTIN_TRACKERS), adDomains = new Set(builtinAdDomains);
  for (const c of comp) {
    for (const [d, sels] of Object.entries(c.data.cosmetic || {})) cosmetic.set(d, (cosmetic.get(d) || []).concat(sels));
    for (const [d, sels] of Object.entries(c.data.cosmeticExc || {})) exc.set(d, (exc.get(d) || []).concat(sels));
    for (const [d, arr] of Object.entries(c.data.scriptlets || {})) scriptlets.set(d, (scriptlets.get(d) || []).concat(arr));
    for (const [d, arr] of Object.entries(c.data.scriptletExc || {})) { const set = scriptletExc.get(d) || new Set(); for (const x of arr) set.add(x); scriptletExc.set(d, set); }
    if (c.cat === 'cookie' || c.cat === 'annoy') cookieGeneric = cookieGeneric.concat(c.data.generic || []);
    for (const d of c.data.popupDomains || []) popupDomains.add(d);
    if (c.cat === 'phishing') continue;
    const target = c.cat === 'trackers' ? trackerDomains : adDomains;
    for (const d of c.data.domains || []) target.add(d);
  }
  const genericIndex = new Map(), genericAlways = [];
  for (const sel of new Set(cookieGeneric)) {
    const m = sel.match(/[#.][A-Za-z_][\w-]*/);
    if (m) { const k = m[0]; const a = genericIndex.get(k); if (a) a.push(sel); else genericIndex.set(k, [sel]); }
    else if (genericAlways.length < 1500) genericAlways.push(sel);
  }
  caches = { cosmetic, exc, scriptlets, scriptletExc, genericIndex, genericAlways, popupDomains, trackerDomains, adDomains };
  return caches;
}
const getCaches = async () => caches || buildCaches();

const inSet = (set, host) => {
  let h = norm(host);
  while (h) { if (set.has(h)) return true; const i = h.indexOf('.'); if (i < 0) break; h = h.slice(i + 1); }
  return false;
};

async function applyLists() {
  const st = await getState();
  const lists = await getLists();
  const comp = await enabledCompiled(st, lists);
  const built = SarabFilters.buildRules(comp.map(c => Object.assign({}, c.data, { cat: c.cat })), { startId: LIST_RULE_START, maxRules: 25000, testSites: TEST_SITES });
  const existing = (await chrome.declarativeNetRequest.getDynamicRules()).filter(r => r.id >= LIST_RULE_START).map(r => r.id);
  let rules = built.rules;
  // إذا رفض Chrome قاعدة واحدة نحذفها ونعيد المحاولة (بدل أن تفشل القائمة كلها)
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: existing, addRules: rules });
      break;
    } catch (e) {
      const msgTxt = String(e.message || e);
      const m = msgTxt.match(/id (\d+)/i);
      if (m) { const bad = Number(m[1]); rules = rules.filter(r => r.id !== bad); continue; }
      console.warn('Sarab lists apply failed', msgTxt);
      if (rules.some(r => r.condition.urlFilter)) { rules = rules.filter(r => !r.condition.urlFilter); continue; }
      rules = []; // آخر حل: نبقي قواعد Sarab الأساسية فقط
    }
  }
  await chrome.storage.local.set({ listSummary: { rules: rules.length, domains: built.domainCount, phish: built.phishCount || 0, truncated: built.truncated, t: Date.now() } });
  caches = null;
  await buildCaches();
  await registerScriptletUserScripts();
}

async function updateLists(force) {
  const lists = await getLists();
  const now = Date.now();
  let changed = false;
  for (const l of lists) {
    if (!l.enabled) continue;
    if (!force && now - (l.lastUpdate || 0) < 20 * 3600 * 1000) continue;
    try {
      const res = await fetch(l.url, { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const text = await res.text();
      if (text.length < 50) throw new Error('empty');
      const p = SarabFilters.parseList(text);
      await chrome.storage.local.set({ ['fl_' + l.id]: p });
      l.lastUpdate = now; l.error = '';
      l.counts = { domains: p.domains.length, rules: p.urlRules.length + p.allowRules.length, cosmetic: Object.values(p.cosmetic).reduce((n, a) => n + a.length, 0) + p.generic.length + Object.values(p.scriptlets).reduce((n, a) => n + a.length, 0) };
      changed = true;
    } catch (e) {
      l.error = String(e.message || e).slice(0, 120);
    }
  }
  await chrome.storage.local.set({ lists: lists.map(({ name, url, cat, feature, builtin, ...rest }) => (builtin ? rest : { name, url, cat, ...rest })) });
  if (changed || force) await applyLists();
  return getLists();
}

/* ======================= الإحصائيات (فكرة 8) وتتبّع التبويبات (فكرة 5) ======================= */
const TYPE_BYTES = { script: 40000, image: 25000, sub_frame: 80000, xmlhttprequest: 4000, media: 400000, stylesheet: 15000, font: 30000, ping: 500, other: 3000 };
let stats = null, tabs = null, flushTimer = null;
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

async function loadStats() {
  if (!stats) stats = (await chrome.storage.local.get('stats')).stats || { days: {}, sites: {}, domains: {}, since: Date.now() };
  if (!tabs) tabs = (await chrome.storage.session.get('tabs')).tabs || {};
}
function scheduleFlush() {
  if (flushTimer) return;
  flushTimer = setTimeout(async () => {
    flushTimer = null;
    // تقليم: أعلى 400 دومين و300 موقع و120 يومًا
    const trim = (o, n) => { const e = Object.entries(o); if (e.length > n * 1.2) return Object.fromEntries(e.sort((a, b) => (b[1].n || b[1]) - (a[1].n || a[1])).slice(0, n)); return o; };
    stats.domains = trim(stats.domains, 400);
    stats.sites = trim(stats.sites, 300);
    const days = Object.keys(stats.days).sort();
    while (days.length > 120) delete stats.days[days.shift()];
    await chrome.storage.local.set({ stats });
    await chrome.storage.session.set({ tabs });
  }, 3000);
}
function bump(kind, n = 1, bytes = 0, site) {
  const d = today();
  const day = stats.days[d] = stats.days[d] || { ads: 0, trackers: 0, popups: 0, cookies: 0, phishing: 0, cleaned: 0, annoy: 0, bytes: 0 };
  day[kind] = (day[kind] || 0) + n;
  day.bytes += bytes;
  if (site) {
    const s = stats.sites[site] = stats.sites[site] || { ads: 0, trackers: 0, n: 0 };
    if (kind === 'ads' || kind === 'trackers') { s[kind]++; s.n++; }
  }
  scheduleFlush();
}

async function countBlocked(d) {
  if (d.tabId < 0 || d.type === 'main_frame') return;
  await loadStats();
  const c = await getCaches();
  let host;
  try { host = norm(new URL(d.url).hostname); } catch (e) { return; }
  const isTracker = inSet(c.trackerDomains, host);
  const kind = isTracker ? 'trackers' : 'ads';
  const t = tabs[d.tabId] = tabs[d.tabId] || { site: '', ads: 0, trackers: 0, hosts: {} };
  t[kind]++;
  const hk = (isTracker ? 't:' : 'a:') + host;
  t.hosts[hk] = (t.hosts[hk] || 0) + 1;
  stats.domains[host] = (stats.domains[host] || 0) + 1;
  bump(kind, 1, TYPE_BYTES[d.type] || 3000, t.site);
}

chrome.webRequest.onErrorOccurred.addListener((d) => {
  if (d.error === 'net::ERR_BLOCKED_BY_CLIENT') countBlocked(d);
}, { urls: ['<all_urls>'] });
const TRACK_SET = new Set(TRACK_PARAMS.map(p => p.toLowerCase()));
chrome.webRequest.onBeforeRedirect.addListener((d) => {
  if (d.redirectUrl && !d.redirectUrl.startsWith(EXT_ORIGIN) && (d.type === 'main_frame' || d.type === 'sub_frame')) {
    try {
      const a = new URL(d.url), b = new URL(d.redirectUrl);
      const had = [...a.searchParams.keys()].some(k => TRACK_SET.has(k.toLowerCase()));
      if (had && a.origin === b.origin && a.pathname === b.pathname && ![...b.searchParams.keys()].some(k => TRACK_SET.has(k.toLowerCase()))) {
        loadStats().then(() => bump('cleaned', 1, 0, ''));
      }
    } catch (e) {}
    return;
  }
  if (!d.redirectUrl || !d.redirectUrl.startsWith(EXT_ORIGIN)) return;
  if (d.type === 'main_frame' && d.redirectUrl.startsWith(EXT_ORIGIN + 'blocked/')) return recordPhish(d);
  countBlocked(d);
}, { urls: ['<all_urls>'] });

/* ======================= الحماية من التصيّد ======================= */
const blockedTabs = new Map();
async function recordPhish(d) {
  const entry = { url: d.url, t: Date.now() };
  blockedTabs.set(d.tabId, entry);
  const { phishTabs = {} } = await chrome.storage.session.get('phishTabs');
  phishTabs[d.tabId] = entry;
  await chrome.storage.session.set({ phishTabs });
  await loadStats();
  let site = ''; try { site = norm(new URL(d.url).hostname); } catch (e) {}
  bump('phishing', 1, 0, '');
  stats.phishSites = stats.phishSites || {};
  stats.phishSites[site] = (stats.phishSites[site] || 0) + 1;
}

chrome.webNavigation.onCommitted.addListener(async (d) => {
  if (d.frameId !== 0) return;
  await loadStats();
  let site = '';
  try { site = norm(new URL(d.url).hostname); } catch (e) {}
  tabs[d.tabId] = { site, ads: 0, trackers: 0, hosts: {} };
  scheduleFlush();
});
chrome.tabs.onRemoved.addListener(async (id) => { await loadStats(); delete tabs[id]; scheduleFlush(); });

/* ======================= السكربتات المضادة (Scriptlets) ======================= */
function scriptletsFor(c, host) {
  const list = [], exc = new Set();
  let h = host;
  while (h) {
    for (const a of c.scriptlets.get(h) || []) list.push(a);
    for (const x of c.scriptletExc.get(h) || []) exc.add(x);
    const i = h.indexOf('.'); if (i < 0) break; h = h.slice(i + 1);
  }
  const seen = new Set();
  return list.filter(a => { const k = JSON.stringify(a); if (exc.has(k) || seen.has(k)) return false; seen.add(k); return true; });
}
/* الطريقة الأساسية: userScripts — تُحقن قبل أي سكربت للصفحة (تحتاج خيار "Allow User Scripts" في تفاصيل الإضافة) */
async function userScriptsReady() {
  try { if (!chrome.userScripts) return false; await chrome.userScripts.getScripts(); return true; } catch (e) { return false; }
}
async function registerScriptletUserScripts() {
  const ready = await userScriptsReady();
  await chrome.storage.session.set({ userScriptsReady: ready });
  if (!ready) return false;
  try { await chrome.userScripts.unregister(); } catch (e) {}
  const c = await getCaches();
  const allow = await getAllowCache();
  const domains = [...c.scriptlets.keys()].filter(d => !allow.has(d)).sort();
  if (!domains.length) return true;
  const lib = sarabRunScriptlets.toString();
  const excl = [...allow].flatMap(d => [`*://${d}/*`, `*://*.${d}/*`]);
  const CH = 150;
  const scripts = [];
  for (let i = 0; i < domains.length; i += CH) {
    const part = domains.slice(i, i + CH);
    const data = {};
    for (const d of part) data[d] = scriptletsFor(c, d);
    const code = '(function(){' + lib + '\nvar D=' + JSON.stringify(data) + ';var h=location.hostname.replace(/^www\\./,"").toLowerCase();var out=[];' +
      'while(h){if(D[h])out=out.concat(D[h]);var i=h.indexOf(".");if(i<0)break;h=h.slice(i+1);}if(out.length)sarabRunScriptlets(out);})();';
    scripts.push({
      id: 'sl' + (i / CH), matches: part.flatMap(d => [`*://${d}/*`, `*://*.${d}/*`]), excludeMatches: excl.length ? excl : undefined,
      js: [{ code }], world: 'MAIN', runAt: 'document_start', allFrames: true
    });
  }
  try { await chrome.userScripts.register(scripts); return true; }
  catch (e) { console.warn('Sarab userScripts', e); await chrome.storage.session.set({ userScriptsReady: false }); return false; }
}

/* الطريقة الاحتياطية: حقن عند بدء تحميل الصفحة (قد يتأخر عن سكربتات الصفحة الأولى) */
chrome.webNavigation.onCommitted.addListener(async (d) => {
  if (!/^https?:/.test(d.url)) return;
  const { userScriptsReady: usr } = await chrome.storage.session.get('userScriptsReady');
  if (usr) return;
  const c = await getCaches();
  if (!c.scriptlets.size) return;
  let host;
  try { host = norm(new URL(d.url).hostname); } catch (e) { return; }
  const list = scriptletsFor(c, host);
  if (!list.length) return;
  const allow = await getAllowCache();
  let site = host;
  if (d.frameId !== 0) { await loadStats(); site = (tabs[d.tabId] && tabs[d.tabId].site) || host; }
  if (allow.has(site) || allow.has(host)) return;
  chrome.scripting.executeScript({
    target: { tabId: d.tabId, frameIds: [d.frameId] }, world: 'MAIN', injectImmediately: true,
    func: sarabRunScriptlets, args: [list]
  }).catch(() => {});
});

/* ======================= النوافذ المنبثقة الدعائية (فكرة 3) ======================= */
const openerOf = new Map();   // tabId الجديد → التبويب المصدر
chrome.webNavigation.onCreatedNavigationTarget.addListener(async (d) => {
  openerOf.set(d.tabId, { src: d.sourceTabId, t: Date.now() });
  checkPopup(d.tabId, d.url);
});
chrome.webNavigation.onBeforeNavigate.addListener((d) => {
  if (d.frameId === 0 && openerOf.has(d.tabId)) checkPopup(d.tabId, d.url);
});
async function checkPopup(tabId, url) {
  const o = openerOf.get(tabId);
  if (!o || Date.now() - o.t > 15000 || !url || url === 'about:blank') return;
  const st = await getState();
  if (!st.settings.popups) return;
  let host, srcSite = '';
  try { host = norm(new URL(url).hostname); } catch (e) { return; }
  try { const src = await chrome.tabs.get(o.src); srcSite = norm(new URL(src.url).hostname); } catch (e) {}
  if (srcSite && effectiveAllowlist(st).includes(srcSite)) return;
  const c = await getCaches();
  if (inSet(c.adDomains, host) || inSet(c.popupDomains, host)) {
    openerOf.delete(tabId);
    chrome.tabs.remove(tabId).catch(() => {});
    chrome.tabs.update(o.src, { active: true }).catch(() => {});
    await loadStats();
    bump('popups', 1, 150000, srcSite);
  }
}

/* ======================= سجل الاكتشافات + التعلّم ======================= */
let queue = Promise.resolve();
const serial = (fn) => (queue = queue.then(fn, fn));

async function handleDetection(msg, sender) {
  const host = norm(msg.host);
  const tabHost = sender.tab ? norm(new URL(sender.tab.url || 'http://x').hostname) : host;
  const site = tabHost || host;
  if (TEST_SITES.some(d => site === d || site.endsWith('.' + d))) return;   // مواقع الاختبار ليست "اصطيادًا"
  const st = await getState();
  const { log = [] } = await chrome.storage.local.get('log');
  const now = Date.now();
  if (log.some(e => e.site === site && e.kind === msg.kind && e.detail === msg.detail && now - e.t < 600000)) return;

  const caught = CAUGHT.has(msg.kind);
  const entry = { t: now, site, frameHost: host, url: msg.url, kind: msg.kind, detail: msg.detail, caught, actions: [] };
  const a = st.adaptive[site] || { level: 1, catches: 0, learned: [], antiHosts: [], history: [] };
  let rulesChanged = false;

  if (msg.kind === 'anti_script' && st.settings.autoLearn) {
    try {
      const h = norm(new URL(msg.detail.split(' ')[0]).hostname);
      if (h && !a.antiHosts.includes(h)) { a.antiHosts.push(h); entry.actions.push({ k: 'a_anti', v: h }); rulesChanged = true; }
    } catch (e) {}
  }
  if (caught) {
    a.catches++;
    const safeSel = msg.selector && !/^[a-z0-9]+$/i.test(msg.selector.trim()) && msg.selector.length >= 3;
    if (safeSel && st.settings.autoLearn) {
      const arr = st.custom[site] || [];
      if (!arr.includes(msg.selector)) {
        arr.push(msg.selector); st.custom[site] = arr;
        a.learned.push(msg.selector);
        entry.actions.push({ k: 'a_learn', v: msg.selector });
      }
    }
    if (st.settings.autoLearn && a.level < 3) {
      const lastUp = a.history.length ? a.history[a.history.length - 1].t : 0;
      if (a.level === 1 || msg.kind === 'manual' || now - lastUp > 3600000) {
        a.level++;
        a.history.push({ t: now, level: a.level });
        entry.actions.push({ k: 'a_level', v: a.level });
        if (a.level === 3) rulesChanged = true;
      }
    }
  }
  entry.levelAfter = a.level;
  st.adaptive[site] = a;
  log.unshift(entry);
  if (log.length > MAX_LOG) log.length = MAX_LOG;
  await chrome.storage.local.set({ log, adaptive: st.adaptive, custom: st.custom });
  if (rulesChanged) await syncDynamicRules(st);

  if (caught && sender.tab) {
    chrome.action.setBadgeBackgroundColor({ tabId: sender.tab.id, color: '#e8445a' });
    if (st.settings.notify) {
      const lang = await gbGetLang();
      chrome.notifications.create('det|' + sender.tab.id + '|' + now, {
        type: 'basic', iconUrl: 'icons/128.png',
        title: gbT(lang, 'nTitle', site),
        message: gbT(lang, 'k_' + msg.kind) + (entry.actions.length ? '\n' + entry.actions.map(x => gbAction(lang, x)).join(' • ') : '') + '\n' + gbT(lang, 'nClick'),
        priority: 1
      });
    }
  }
}

chrome.notifications.onClicked.addListener((id) => {
  const [kind, val] = id.split('|');
  if (kind === 'det' && val) chrome.tabs.reload(Number(val)).catch(() => {});
  if (kind === 'upd') chrome.storage.local.get('updateInfo').then(({ updateInfo }) => updateInfo && chrome.tabs.create({ url: updateInfo.url }));
  chrome.notifications.clear(id);
});

/* ======================= تحديثات Sarab (فكرة 12) ======================= */
const cmpVer = (a, b) => {
  const pa = String(a).replace(/^v/, '').split('.').map(Number), pb = String(b).replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0); }
  return 0;
};
async function checkUpdate(manual) {
  const current = chrome.runtime.getManifest().version;
  const info = { current, checked: Date.now(), status: 'ok', latest: current, url: `https://github.com/${UPDATE_REPO}/releases` };
  try {
    const res = await fetch(`https://api.github.com/repos/${UPDATE_REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-cache' });
    if (res.status === 404) info.status = 'no-release';
    else if (!res.ok) throw new Error('HTTP ' + res.status);
    else {
      const r = await res.json();
      info.latest = String(r.tag_name || current).replace(/^v/, '');
      info.url = r.html_url || info.url;
      const zip = (r.assets || []).find(a => /\.zip$/i.test(a.name));
      if (zip) info.zip = zip.browser_download_url;
      info.notes = String(r.body || '').slice(0, 1500);
    }
  } catch (e) { info.status = 'error'; info.error = String(e.message || e).slice(0, 100); }
  info.available = cmpVer(info.latest, current) > 0;
  const { updateInfo: prev } = await chrome.storage.local.get('updateInfo');
  await chrome.storage.local.set({ updateInfo: info });
  if (info.available) {
    chrome.action.setBadgeText({ text: '↑' }).catch(() => {});
    if (!prev || prev.notifiedFor !== info.latest) {
      const lang = await gbGetLang();
      chrome.notifications.create('upd|' + info.latest, { type: 'basic', iconUrl: 'icons/128.png', title: gbT(lang, 'updTitle', info.latest), message: gbT(lang, 'updMsg'), priority: 1 });
      info.notifiedFor = info.latest;
      await chrome.storage.local.set({ updateInfo: info });
    }
  }
  return info;
}

/* ======================= التشغيل والمنبّهات ======================= */
/* تنظيف: حذف أي "تعلّم" خاطئ سابق على مواقع اختبار الحاجبات (v2.2.1) */
async function purgeTestSiteLearning() {
  const st = await getState();
  const isTest = (h) => TEST_SITES.some(d => h === d || h.endsWith('.' + d));
  let changed = false;
  for (const h of Object.keys(st.adaptive)) if (isTest(h)) { delete st.adaptive[h]; changed = true; }
  for (const h of Object.keys(st.custom)) if (isTest(h)) { delete st.custom[h]; changed = true; }
  const { log = [] } = await chrome.storage.local.get('log');
  const clean = log.filter(e => !isTest(e.site));
  if (clean.length !== log.length) changed = true;
  if (changed) await chrome.storage.local.set({ adaptive: st.adaptive, custom: st.custom, log: clean });
}
async function init(reason) {
  await purgeTestSiteLearning();
  await applyAll();
  try { await chrome.declarativeNetRequest.setExtensionActionOptions({ displayActionCountAsBadgeText: true }); } catch (e) {}
  chrome.action.setBadgeBackgroundColor({ color: '#5b3df0' });
  chrome.alarms.create('tick', { periodInMinutes: 1 });
  chrome.alarms.create('lists', { delayInMinutes: 1, periodInMinutes: 360 });
  chrome.alarms.create('update', { delayInMinutes: 2, periodInMinutes: 720 });
  if (reason === 'install') chrome.tabs.create({ url: chrome.runtime.getURL('dashboard/index.html#welcome') });
}
chrome.runtime.onInstalled.addListener((d) => init(d.reason));
chrome.runtime.onStartup.addListener(() => init('startup'));

chrome.alarms.onAlarm.addListener(async (a) => {
  if (a.name === 'tick') {
    const st = await getState();
    const key = effectiveAllowlist(st).sort().join(',');
    const { schedKey } = await chrome.storage.session.get('schedKey');
    if (key !== schedKey) await applyAll();     // بدأ/انتهى وقت في الجدول
  } else if (a.name === 'lists') {
    await updateLists(false);
  } else if (a.name === 'update') {
    const st = await getState();
    if (st.settings.updateCheck && !FROM_STORE) await checkUpdate(false);
  }
});

/* ======================= النسخ الاحتياطي (فكرة 2) ======================= */
async function exportData(includeLog) {
  const keys = ['allowlist', 'custom', 'adaptive', 'settings', 'lists'];
  if (includeLog) keys.push('log', 'stats');
  const d = await chrome.storage.local.get(keys);
  return { app: 'Sarab', version: chrome.runtime.getManifest().version, exported: new Date().toISOString(), data: d };
}
async function importData(obj, mode) {
  if (!obj || obj.app !== 'Sarab' || !obj.data) throw new Error('invalid');
  const cur = await chrome.storage.local.get(['allowlist', 'custom', 'adaptive', 'settings', 'lists', 'log']);
  const d = obj.data;
  let next;
  if (mode === 'replace') next = d;
  else {
    const custom = Object.assign({}, cur.custom || {});
    for (const [h, sels] of Object.entries(d.custom || {})) custom[h] = [...new Set([...(custom[h] || []), ...sels])];
    const adaptive = Object.assign({}, cur.adaptive || {});
    for (const [h, a] of Object.entries(d.adaptive || {})) {
      const c = adaptive[h];
      adaptive[h] = c ? { ...c, level: Math.max(c.level, a.level), catches: c.catches + a.catches,
        learned: [...new Set([...c.learned, ...a.learned])], antiHosts: [...new Set([...c.antiHosts, ...a.antiHosts])],
        history: [...c.history, ...a.history].sort((x, y) => x.t - y.t) } : a;
    }
    const sCur = cur.settings || {}, sNew = d.settings || {};
    const settings = Object.assign({}, sCur, sNew, {
      schedules: [...(sCur.schedules || []), ...(sNew.schedules || []).filter(s => !(sCur.schedules || []).some(c => c.id === s.id))],
      focusSites: [...new Set([...(sCur.focusSites || []), ...(sNew.focusSites || [])])]
    });
    next = { allowlist: [...new Set([...(cur.allowlist || []), ...(d.allowlist || [])])], custom, adaptive, settings };
    if (d.lists) next.lists = d.lists;
    if (d.log) next.log = [...(cur.log || []), ...d.log].sort((a, b) => b.t - a.t).slice(0, MAX_LOG);
  }
  await chrome.storage.local.set(next);
  await applyAll();
  await updateLists(false);
}

/* ======================= الرسائل ======================= */
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  (async () => {
    if (msg.type === 'detection') { await serial(() => handleDetection(msg, sender)); return reply({ ok: true }); }
    const st = await getState();
    const h = norm(msg.host);
    switch (msg.type) {
      case 'getSiteConfig': {
        const a = st.adaptive[h];
        return reply({ level: a ? a.level : 1, videoAds: st.settings.videoAds, annoyances: st.settings.annoyances,
          survey: st.settings.cookies || st.settings.annoyances, focus: (st.settings.focusSites || []).includes(h) });
      }
      case 'getSiteState': {
        const { log = [], updateInfo } = await chrome.storage.local.get(['log', 'updateInfo']);
        await loadStats();
        const mine = log.filter(e => e.site === h);
        const t = msg.tabId != null ? tabs[msg.tabId] : null;
        const sched = (st.settings.schedules || []).some(s => scheduleActive(s) && norm(s.site) === h);
        return reply({
          enabled: !effectiveAllowlist(st).includes(h), manualOff: st.allowlist.includes(h), scheduled: sched,
          customCount: (st.custom[h] || []).length, level: st.adaptive[h] ? st.adaptive[h].level : 1,
          caught: mine.filter(e => e.caught).length, attempts: mine.filter(e => !e.caught).length,
          tab: t ? { ads: t.ads, trackers: t.trackers, hosts: t.hosts } : null,
          today: stats.days[today()] || { ads: 0, trackers: 0, popups: 0, cookies: 0, phishing: 0, bytes: 0 },
          focus: (st.settings.focusSites || []).includes(h),
          update: updateInfo && updateInfo.available ? updateInfo : null
        });
      }
      case 'toggleSite': {
        st.allowlist = st.allowlist.includes(h) ? st.allowlist.filter(x => x !== h) : [...st.allowlist, h];
        await chrome.storage.local.set({ allowlist: st.allowlist });
        await applyAll();
        return reply({ enabled: !effectiveAllowlist(st).includes(h) });
      }
      case 'setLevel': {
        const a = st.adaptive[h] || { level: 1, catches: 0, learned: [], antiHosts: [], history: [] };
        a.level = msg.level; a.history.push({ t: Date.now(), level: msg.level, manual: true });
        st.adaptive[h] = a;
        await chrome.storage.local.set({ adaptive: st.adaptive });
        await syncDynamicRules(st);
        return reply({ level: a.level });
      }
      case 'resetSite': {
        const a = st.adaptive[h];
        if (a && st.custom[h]) st.custom[h] = st.custom[h].filter(s => !a.learned.includes(s));
        delete st.adaptive[h];
        await chrome.storage.local.set({ adaptive: st.adaptive, custom: st.custom });
        await syncDynamicRules(st);
        return reply({ ok: true });
      }
      case 'clearLog': await chrome.storage.local.set({ log: [] }); return reply({ ok: true });
      case 'clearStats': stats = { days: {}, sites: {}, domains: {}, since: Date.now() }; await chrome.storage.local.set({ stats }); return reply({ ok: true });
      case 'saveSettings': {
        const before = st.settings;
        const next = Object.assign({}, before, msg.settings);
        await chrome.storage.local.set({ settings: next });
        const scriptKeys = ['fingerprint', 'popups', 'cookies', 'trackers', 'schedules', 'twitch', 'cleanUrls', 'annoyances'];
        if (scriptKeys.some(k => JSON.stringify(before[k]) !== JSON.stringify(next[k]))) await applyAll();
        if (before.trackers !== next.trackers || before.cookies !== next.cookies || before.phishing !== next.phishing || before.annoyances !== next.annoyances) {
          if ((next.phishing && !before.phishing) || (next.annoyances && !before.annoyances)) await updateLists(false); else await applyLists();
        }
        return reply({ ok: true });
      }
      case 'toggleFocusSite': {
        const fs = new Set(st.settings.focusSites || []);
        fs.has(h) ? fs.delete(h) : fs.add(h);
        await chrome.storage.local.set({ settings: Object.assign(st.settings, { focusSites: [...fs] }) });
        return reply({ on: fs.has(h) });
      }
      case 'addCustom': {
        const arr = st.custom[h] || [];
        if (msg.selector && !arr.includes(msg.selector)) arr.push(msg.selector);
        st.custom[h] = arr;
        await chrome.storage.local.set({ custom: st.custom });
        return reply({ ok: true });
      }
      case 'clearCustom': delete st.custom[h]; await chrome.storage.local.set({ custom: st.custom }); return reply({ ok: true });
      case 'applyCustom': {
        // كل CSS يُحقن بأصل USER: غير مرئي للموقع
        if (!sender.tab) return reply({ ok: true });
        const tabHost = norm(new URL(sender.tab.url || 'http://x').hostname);
        const c = await getCaches();
        const sels = new Set([...(st.custom[h] || []), ...(st.custom[tabHost] || [])]);
        // قواعد القوائم الخاصة بهذا الموقع ودوميناته الأعلى
        let d = h; const excl = new Set();
        while (d) {
          for (const s of c.cosmetic.get(d) || []) sels.add(s);
          for (const s of c.exc.get(d) || []) excl.add(s);
          const i = d.indexOf('.'); if (i < 0) break; d = d.slice(i + 1);
        }
        let list = [...sels].filter(s => !excl.has(s));
        if (st.settings.annoyances) list = list.concat(APP_BANNER_CSS);
        if (st.settings.hideChat) list = list.concat(CHAT_CSS);
        if (list.length) {
          const css = list.map(s => s + '{display:none!important}').join('\n');
          await chrome.scripting.insertCSS({ target: { tabId: sender.tab.id, frameIds: [sender.frameId || 0] }, css, origin: 'USER' }).catch(() => {});
        }
        return reply({ ok: true, count: list.length });
      }
      case 'cosmeticSurvey': {
        // قواعد الإخفاء العامة (كوكيز/إزعاجات): نحقن فقط ما يطابق عناصر موجودة في الصفحة
        if (!sender.tab) return reply({ ok: true });
        const c = await getCaches();
        let d = h; const excl = new Set();
        while (d) { for (const s of c.exc.get(d) || []) excl.add(s); const i = d.indexOf('.'); if (i < 0) break; d = d.slice(i + 1); }
        const out = [];
        if (msg.first) for (const s of c.genericAlways) if (!excl.has(s)) out.push(s);
        for (const tok of msg.tokens || []) for (const s of c.genericIndex.get(tok) || []) if (!excl.has(s)) out.push(s);
        if (out.length) {
          await chrome.scripting.insertCSS({ target: { tabId: sender.tab.id, frameIds: [sender.frameId || 0] },
            css: out.map(s => s + '{display:none!important}').join('\n'), origin: 'USER' }).catch(() => {});
        }
        return reply({ ok: true, count: out.length });
      }
      case 'stat': {
        await loadStats();
        const site = sender.tab ? norm(new URL(sender.tab.url || 'http://x').hostname) : '';
        if (['popups', 'cookies', 'annoy'].includes(msg.kind)) bump(msg.kind, 1, msg.kind === 'popups' ? 150000 : 0, site);
        return reply({ ok: true });
      }
      case 'getDashboard': {
        await loadStats();
        const d = await chrome.storage.local.get(['log', 'adaptive', 'listSummary', 'updateInfo']);
        return reply({ settings: st.settings, allowlist: st.allowlist, stats, lists: await getLists(), listSummary: d.listSummary || null,
          log: d.log || [], adaptive: d.adaptive || {}, updateInfo: d.updateInfo || null, version: chrome.runtime.getManifest().version, repo: UPDATE_REPO,
          fromStore: FROM_STORE });
      }
      case 'updateLists': return reply({ lists: await updateLists(true) });
      case 'setListEnabled': {
        const lists = await getLists();
        const l = lists.find(x => x.id === msg.id); if (l) l.enabled = msg.enabled;
        await chrome.storage.local.set({ lists: lists.map(({ name, url, cat, feature, builtin, ...rest }) => (builtin ? rest : { name, url, cat, ...rest })) });
        if (msg.enabled && l && !l.lastUpdate) await updateLists(false); else await applyLists();
        return reply({ lists: await getLists() });
      }
      case 'addList': {
        const lists = await getLists();
        if (!/^https:\/\//.test(msg.url || '')) return reply({ error: 'url' });
        const id = 'u_' + Date.now().toString(36);
        lists.push({ id, name: msg.name || new URL(msg.url).hostname, url: msg.url, cat: 'ads', enabled: true, lastUpdate: 0, error: '', counts: null });
        await chrome.storage.local.set({ lists: lists.map(({ name, url, cat, feature, builtin, ...rest }) => (builtin ? rest : { name, url, cat, ...rest })) });
        return reply({ lists: await updateLists(false) });
      }
      case 'removeList': {
        const lists = (await getLists()).filter(l => l.builtin || l.id !== msg.id);
        await chrome.storage.local.remove('fl_' + msg.id);
        await chrome.storage.local.set({ lists: lists.map(({ name, url, cat, feature, builtin, ...rest }) => (builtin ? rest : { name, url, cat, ...rest })) });
        await applyLists();
        return reply({ lists: await getLists() });
      }
      case 'userScriptsStatus': return reply({ ready: await registerScriptletUserScripts(), available: !!chrome.userScripts, id: chrome.runtime.id });
      case 'getBlocked': {
        const tid = sender.tab ? sender.tab.id : -1;
        let e = blockedTabs.get(tid);
        if (!e) { const { phishTabs = {} } = await chrome.storage.session.get('phishTabs'); e = phishTabs[tid]; }
        return reply(e || null);
      }
      case 'proceedBlocked': {
        let host = '';
        try { host = norm(new URL(msg.url).hostname); } catch (e) { return reply({ error: 'url' }); }
        const { phishAllow = [] } = await chrome.storage.session.get('phishAllow');
        if (!phishAllow.includes(host)) phishAllow.push(host);
        await chrome.storage.session.set({ phishAllow });
        await syncDynamicRules(st);
        return reply({ ok: true });
      }
      case 'checkUpdate': return reply(await checkUpdate(true));
      case 'exportData': return reply(await exportData(msg.includeLog));
      case 'importData': try { await importData(msg.data, msg.mode); return reply({ ok: true }); } catch (e) { return reply({ error: String(e.message || e) }); }
      default: return reply({});
    }
  })();
  return true;
});

// للاختبار فقط (نسخة المطوّر): تحميل قائمة من نص مباشرة
if (!FROM_STORE) self.__sarabImportListText = async (id, text) => {
  const p = SarabFilters.parseList(text);
  const lists = await getLists();
  const l = lists.find(x => x.id === id);
  if (l) { l.lastUpdate = Date.now(); l.counts = { domains: p.domains.length, rules: p.urlRules.length + p.allowRules.length, cosmetic: Object.keys(p.cosmetic).length }; }
  await chrome.storage.local.set({ ['fl_' + id]: p, lists: lists.map(({ name, url, cat, feature, builtin, ...rest }) => (builtin ? rest : { name, url, cat, ...rest })) });
  await applyLists();
  return (await chrome.storage.local.get('listSummary')).listSummary;
};
