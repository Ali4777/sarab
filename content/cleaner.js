/* Sarab — سكربت معزول (isolated world): تنظيف ذكي للحاويات، إزالة نوافذ "أوقف حاجب الإعلانات"،
   تخطي إعلانات يوتيوب، وأداة اختيار عنصر يدوي. */
(function () {
  'use strict';
  if (window.__gbCleaner) return;
  window.__gbCleaner = true;

  const host = location.hostname.replace(/^www\./, '');
  const isTop = window === window.top;

  /* ---------- 0) سجل الاكتشافات + مستوى التخفي المُتعلَّم لهذا الموقع ---------- */
  let level = 1;   // 1 عادي، 2 بعد أول اصطياد، 3 تخفٍّ كامل
  let cfg = { videoAds: true, focus: false };
  chrome.runtime.sendMessage({ type: 'getSiteConfig', host }).then(c => {
    if (!c) return;
    if (c.level) level = c.level;
    cfg = Object.assign(cfg, c);
    if (cfg.focus && isTop) {
      const go = () => setTimeout(() => { if (!focusState) toggleFocus(true); }, 1200);
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go, { once: true }); else go();
    }
  }).catch(() => {});

  const GB_EVT = '__gb_ev_7f3a91';
  const seen = new Set();
  const log = (kind, detail, selector) => {
    detail = String(detail || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    const key = kind + '|' + detail;
    if (seen.has(key)) return;
    seen.add(key);
    chrome.runtime.sendMessage({ type: 'detection', kind, detail, selector: selector || '', host, url: location.href, frame: isTop ? 'top' : 'iframe' }).catch(() => {});
  };
  document.addEventListener(GB_EVT, (e) => {
    e.stopImmediatePropagation();
    try {
      const d = JSON.parse(e.detail);
      if (d.type === 'popup_blocked') chrome.runtime.sendMessage({ type: 'stat', kind: 'popups' }).catch(() => {});
      else if (d.type === 'annoy_blocked') chrome.runtime.sendMessage({ type: 'stat', kind: 'annoy' }).catch(() => {});
      else log(d.type, d.detail);
    } catch (err) {}
  }, true);

  // سكربتات مكافحة الحاجب المعروفة
  const ANTI_RE = /fundingchoicesmessages|getadmiral|admiral|blockthrough|pagefair|fuckadblock|blockadblock|sniffadblock|detectadblock|adblock-?detect|adblock-?detector|adrecover|anti-?adblock|adblock-?notice|adblockwall/i;
  const checkAntiScript = (el) => {
    const src = el.src || el.getAttribute('src') || '';
    if (src && ANTI_RE.test(src)) log('anti_script', src);
  };

  /* ---------- 1) عناصر أخفاها المستخدم يدويًا (تُحقن عبر الخلفية كـ USER CSS غير مرئي للموقع) ---------- */
  chrome.runtime.sendMessage({ type: 'applyCustom', host }).catch(() => {});

  /* ---------- 2) إخفاء ذكي لحاويات الإعلانات ----------
     نخفي الحاوية فقط إذا كانت فيها محتوى إعلاني فعلي (iframe/صورة/فيديو).
     العناصر الفارغة (الطُعم الذي يستخدمه الموقع للكشف) نتركها كما هي فيبقى ارتفاعها طبيعيًا. */
  const CANDIDATES = [
    '[id^="div-gpt-ad"]', '[id^="google_ads_"]', '[id^="ad-slot"]', '[id^="ad_"]', '[id^="ad-"]',
    '[class^="ad-"]', '[class*=" ad-"]', '[class*="advert"]', '[class*="ad-container"]', '[class*="ad-wrapper"]',
    '[class*="AdSlot"]', '[class*="adslot"]', '[class*="ad-banner"]', '[class*="sponsor"]',
    '[data-ad-slot]', '[data-ad-unit]', '[data-adunit]', '[data-google-query-id]', 'ins.adsbygoogle',
    '[aria-label="Advertisement" i]', '[aria-label="إعلان"]'
  ].join(',');
  const AD_SRC = /doubleclick|googlesyndication|googleadservices|amazon-adsystem|adnxs|taboola|outbrain|criteo|pubmatic|rubicon|adsrvr|mgid|propeller|adsterra|exoclick|popads|media\.net|teads|smartadserver|\/ads?\//i;

  const hidden = new WeakSet();   // بدون أي attribute في الـDOM حتى لا يُكتشف
  const hide = (el) => {
    el.style.setProperty('display', 'none', 'important');
    hidden.add(el);
  };

  const hasAdContent = (el) => {
    for (const f of el.querySelectorAll('iframe, img, video, embed, object')) {
      const src = f.src || f.getAttribute('data-src') || '';
      if (f.tagName === 'IFRAME' && (!src || src === 'about:blank' || AD_SRC.test(src) || f.id.startsWith('google_ads'))) return true;
      if (AD_SRC.test(src)) return true;
    }
    for (const a of el.querySelectorAll('a[href]')) if (AD_SRC.test(a.href)) return true;
    return false;
  };

  const cleanContainers = () => {
    const vh = window.innerHeight * 1.5;
    for (const el of document.querySelectorAll(CANDIDATES)) {
      if (hidden.has(el) || el === document.body || el === document.documentElement) continue;
      if (el.getBoundingClientRect().height > vh) continue;          // لا نخفي أقسامًا ضخمة من الصفحة
      if (!el.firstElementChild) continue;                            // عنصر فارغ = غالبًا طُعم كشف، نتركه
      if (hasAdContent(el)) hide(el);
    }
  };

  /* ---------- 3) إزالة نوافذ "أنت تستخدم حاجب إعلانات" ---------- */
  // نوحّد الكتابة العربية (إأآ→ا، ى→ي، ة→ه) ونزيل التشكيل والتطويل قبل المطابقة
  const nz = (t) => String(t || '').toLowerCase()
    .replace(/[ً-ْـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  // رسالة كشف حقيقية = ذكر حاجب الإعلانات + طلب صريح منك (أوقف/عطّل/اسمح/ادعمنا…).
  // مجرد ذكر "Ad Blocker" (مثل عنوان "Ad Blocker Test") لا يكفي.
  const BLOCKER_RE = new RegExp([
    'ad ?-?block', 'ads? ?-?blocker', 'adblocker', 'ublock', 'adguard', 'content ?blocker', 'blocking (software|extension)',
    'ادبلوك', 'اد بلوك', 'ادبلك',
    '(حاجب|حاجبات|مانع|مانعات|حجب|حظر|منع|مزيل|برنامج حجب|برامج حجب|اضافه حجب|اداه حجب|اداه حظر)\\s*(ال)?اعلان'
  ].join('|'), 'i');
  const ASK_RE = new RegExp([
    'disabl', 'turn(ing)? (it )?off', 'deactivat', 'pause', 'whitelist', 'white-list', 'allow ?list', 'allow(ing)? ads', 'unblock',
    'support us', 'please', 'we (have )?detected', "we've detected", 'looks like you', 'it seems', 'you are using', "you're using",
    'continue (reading|to)', 'to (access|view|read|watch|continue)',
    'اوقف', 'ايقاف', 'عطل', 'تعطيل', 'اسمح', 'السماح', 'تسمح', 'القائمه البيضاء', 'ادعم', 'دعمنا', 'يرجي', 'الرجاء', 'من فضلك',
    'نلاحظ', 'لاحظنا', 'يبدو', 'اكتشفنا', 'تستخدم', 'للمتابعه', 'لمتابعه'
  ].join('|'), 'i');
  const isWallText = (t) => { const n = nz(t); return BLOCKER_RE.test(n) && ASK_RE.test(n); };
  // مواقع اختبار الحاجبات: تذكر "Ad Blocker" في كل مكان، ولا تحاول منعك
  const TEST_HOSTS = ['windscribe.com', 'adblock-tester.com', 'd3ward.github.io', 'canyoublockit.com', 'addtester.pages.dev',
    'blockyoutest.com', 'testpages.adblockplus.org', 'coveryourtracks.eff.org', 'toolz.d3ward.com', 'adblock.turtlecute.org'];
  const onTestSite = TEST_HOSTS.some(d => host === d || host.endsWith('.' + d));
  let wallRemovedAt = 0;

  const coversScreen = (r, ratio) =>
    r.width * r.height >= window.innerWidth * window.innerHeight * ratio;

  const killWalls = () => {
    if (!document.body || onTestSite) return;
    let found = false;
    for (const el of document.body.querySelectorAll('div, section, aside, dialog, [role="dialog"]')) {
      if (hidden.has(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && cs.position !== 'absolute' && el.tagName !== 'DIALOG') continue;
      const txt = el.innerText || '';
      if (txt.length < 15 || txt.length > 3000 || !isWallText(txt)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 200 || r.height < 80) continue;
      const big = coversScreen(r, 0.3);
      if ((parseInt(cs.zIndex, 10) || 0) < 10 && el.tagName !== 'DIALOG' && !big) continue;
      log('wall_removed', txt.slice(0, 250), cssPath(el));
      el.remove(); found = true;
    }
    if (found) wallRemovedAt = Date.now();
    if (found || Date.now() - wallRemovedAt < 5000) {
      // خلفيات معتمة بلا نص تغطي الشاشة
      for (const el of document.body.querySelectorAll('div')) {
        const cs = getComputedStyle(el);
        if (cs.position !== 'fixed' || (parseInt(cs.zIndex, 10) || 0) < 100) continue;
        if ((el.innerText || '').trim().length > 0) continue;
        if (coversScreen(el.getBoundingClientRect(), 0.8)) el.remove();
      }
      // إعادة التمرير وإزالة التمويه
      for (const n of [document.documentElement, document.body]) {
        if (getComputedStyle(n).overflow === 'hidden' || getComputedStyle(n).overflowY === 'hidden') {
          n.style.setProperty('overflow', 'auto', 'important');
        }
        n.classList.remove('modal-open', 'no-scroll', 'noscroll', 'overflow-hidden');
      }
      for (const el of document.querySelectorAll('body > *')) {
        const f = getComputedStyle(el).filter;
        if (f && f.includes('blur')) el.style.setProperty('filter', 'none', 'important');
      }
    }
  };

  /* ---------- 3.5) رسائل داخل الصفحة تطلب إيقاف الحاجب + سكربتات مكافحة جديدة ---------- */
  const pendingAdded = [];
  const checkNotices = () => {
    const list = pendingAdded.splice(0);
    for (const n of list) {
      if (n.nodeType !== 1 || !n.isConnected || hidden.has(n)) continue;
      if (n.tagName === 'SCRIPT' || n.tagName === 'IFRAME') { checkAntiScript(n); continue; }
      for (const sc of n.querySelectorAll('script[src], iframe[src]')) checkAntiScript(sc);
      if (!isTop || onTestSite) continue;
      const txt = (n.innerText || '').trim();
      if (txt.length < 15 || txt.length > 400 || !isWallText(txt)) continue;
      if (n.offsetHeight === 0) continue;
      log('notice', txt, cssPath(n));
      hide(n);
    }
  };

  /* ---------- 3.6) مسح كامل للصفحة بحثًا عن رسائل كشف (حتى الموجودة من البداية) ---------- */
  let lastScan = 0;
  const reported = new WeakSet();
  const scanNotices = (force) => {
    if (!isTop || !document.body || onTestSite) return;
    const now = Date.now();
    if (!force && now - lastScan < 2000) return;
    lastScan = now;
    const hits = [];
    for (const el of document.body.querySelectorAll('div, p, section, article, aside, span, center, h1, h2, h3, h4, h5, strong, b, td, li, dialog, font')) {
      if (reported.has(el) || hidden.has(el)) continue;
      const tc = el.textContent;
      if (!tc || tc.length < 15 || tc.length > 1500 || !isWallText(tc)) continue;   // فلترة رخيصة
      const txt = (el.innerText || '').trim();
      if (txt.length < 15 || txt.length > 400 || !isWallText(txt)) continue;
      if (el.offsetHeight === 0) continue;
      hits.push(el);
    }
    // نأخذ أصغر عنصر يحتوي الرسالة (لا نخفي حاويات كبيرة)
    const minimal = hits.filter(el => !hits.some(o => o !== el && el.contains(o)));
    for (const el of minimal.slice(0, 5)) {
      reported.add(el);
      // نصعد للحاوية المرئية الصغيرة (مربع الرسالة) إن وُجدت
      let box = el;
      while (box.parentElement && box.parentElement !== document.body &&
             (box.parentElement.innerText || '').length < 600 && box.parentElement.getBoundingClientRect().height < window.innerHeight * 0.9) {
        box = box.parentElement;
      }
      log('notice', el.innerText, cssPath(box) || cssPath(el));
      hide(box);
    }
    // إن وُجدت رسالة: نعيد التمرير ونزيل الخلفيات المعتمة والتمويه
    if (minimal.length) { wallRemovedAt = Date.now(); try { killWalls(); } catch (e) {} }
  };

  /* ---------- 4) يوتيوب: تسريع/تخطي أي إعلان فيديو يتسرّب ---------- */
  const isYouTube = /(^|\.)youtube\.com$/.test(location.hostname);
  const ytSkip = () => {
    const player = document.querySelector('.html5-video-player');
    if (!player) return;
    const btn = document.querySelector('.ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-skip-ad-button, button[id^="skip-button"]');
    if (btn) btn.click();
    if (player.classList.contains('ad-showing') || player.classList.contains('ad-interrupting')) {
      const v = player.querySelector('video');
      if (v) {
        v.muted = true;
        if (isFinite(v.duration) && v.duration > 0) v.currentTime = Math.max(0, v.duration - 0.1);
        v.playbackRate = 16;
      }
    }
  };

  /* ---------- 4.5) إعلانات الفيديو في المشغّلات الأخرى (IMA / Video.js / JW Player / VAST) ---------- */
  const AD_STATE = '.ima-ad-container video, .vjs-ad-playing video, .vjs-ad-loading video, .jw-flag-ads video, .jw-flag-ads-vpaid video, ' +
    '[class*="preroll" i] video, [class*="pre-roll" i] video, [class*="video-ad" i] video, [class*="videoAd" i] video, [id*="preroll" i] video, ' +
    '.fp-ad video, .plyr--ad video, .ad-playing video, .ad-showing video, [data-ad-playing="true"] video';
  const SKIP_BTN = '.videoAdUiSkipButton, .jw-skip, .jw-skippable, .vast-skip-button, .skip-ad, .skipAd, [class*="skip-ad" i], [class*="skipAd" i], [class*="ad-skip" i], [aria-label*="Skip Ad" i], [aria-label*="تخطي" i]';
  let videoTimer = null;
  const skipVideoAds = () => {
    if (!document.querySelector('video')) return;
    for (const btn of document.querySelectorAll(SKIP_BTN)) { if (btn.offsetParent) { try { btn.click(); } catch (e) {} } }
    for (const v of document.querySelectorAll(AD_STATE)) {
      v.muted = true;
      if (isFinite(v.duration) && v.duration > 0 && v.duration < 180) { v.currentTime = Math.max(0, v.duration - 0.05); }
      try { v.playbackRate = 16; } catch (e) {}
    }
    if (!videoTimer) videoTimer = setInterval(() => { try { skipVideoAds(); } catch (e) {} }, 1000);
  };

  /* ---------- 4.6) وضع "أنا مستعجل": إظهار المحتوى الأساسي فقط ---------- */
  let focusState = null;
  const findMain = () => {
    const pick = [...document.querySelectorAll('article, main, [role="main"], [itemprop="articleBody"], .post-content, .entry-content, .article-body, #content, .content')]
      .filter(el => (el.innerText || '').length > 400)
      .sort((a, b) => (b.innerText || '').length - (a.innerText || '').length);
    // نفضّل أصغر عنصر يحتوي معظم نص الصفحة
    const scoreOf = (el) => [...el.querySelectorAll('p')].reduce((n, p) => n + (p.innerText || '').length, 0);
    let best = null, bestScore = 0;
    for (const el of document.querySelectorAll('div, section, article, main')) {
      const ps = el.querySelectorAll(':scope > p, :scope > div > p').length;
      if (ps < 2) continue;
      const sc = scoreOf(el);
      if (sc > bestScore) { best = el; bestScore = sc; }
    }
    const tagged = pick.find(el => !best || el.contains(best) && (el.innerText || '').length < (best.innerText || '').length * 2.5);
    return tagged || best || pick[0] || null;
  };
  const toggleFocus = (on) => {
    if (focusState && on !== true) {
      for (const [el, prev] of focusState.hidden) el.style.display = prev;
      focusState.main.removeAttribute('style');
      if (focusState.mainStyle) focusState.main.setAttribute('style', focusState.mainStyle);
      focusState = null;
      return false;
    }
    if (focusState) return true;
    const main = findMain();
    if (!main) return false;
    const hiddenEls = [];
    let cur = main;
    while (cur && cur !== document.body && cur.parentElement) {
      for (const sib of cur.parentElement.children) {
        if (sib === cur || ['SCRIPT', 'STYLE', 'LINK', 'META'].includes(sib.tagName)) continue;
        hiddenEls.push([sib, sib.style.display]);
        sib.style.setProperty('display', 'none', 'important');
      }
      cur = cur.parentElement;
    }
    // نوافذ ثابتة خارج المحتوى (أشرطة لاصقة، دردشة، إعلانات عائمة)
    for (const el of document.body.querySelectorAll('*')) {
      if (main.contains(el) || el.contains(main)) continue;
      const pos = getComputedStyle(el).position;
      if (pos === 'fixed' || pos === 'sticky') { hiddenEls.push([el, el.style.display]); el.style.setProperty('display', 'none', 'important'); }
    }
    // إخفاء أقسام "قد يعجبك" والتعليقات داخل المحتوى نفسه
    for (const el of main.querySelectorAll('aside, [class*="related" i], [class*="recommend" i], [class*="newsletter" i], [class*="comments" i], [class*="share" i], [class*="social" i], iframe')) {
      hiddenEls.push([el, el.style.display]); el.style.setProperty('display', 'none', 'important');
    }
    const mainStyle = main.getAttribute('style');
    main.style.setProperty('max-width', '860px', 'important');
    main.style.setProperty('margin', '24px auto', 'important');
    main.style.setProperty('float', 'none', 'important');
    main.style.setProperty('width', 'auto', 'important');
    main.style.setProperty('font-size', '1.08em', 'important');
    main.style.setProperty('line-height', '1.8', 'important');
    focusState = { main, hidden: hiddenEls, mainStyle };
    window.scrollTo({ top: Math.max(0, main.getBoundingClientRect().top + scrollY - 20) });
    return true;
  };

  /* ---------- 4.7) الإزعاجات: نوافذ "اشترك في النشرة" والفيديو العائم ---------- */
  const NEWSLETTER = /(newsletter|subscribe|sign up for|join our (mailing|email)|get \d+% off|exclusive (offers|deals)|stay (updated|in the loop)|اشترك|اشتراك|النشرة|القائمة البريدية|بريدك الإلكتروني|احصل على خصم)/i;
  const killNewsletter = () => {
    if (!isTop || !document.body) return;
    let found = false;
    for (const el of document.body.querySelectorAll('div, section, aside, dialog, form, [role="dialog"]')) {
      if (hidden.has(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && el.tagName !== 'DIALOG' && el.getAttribute('aria-modal') !== 'true') continue;
      if (!el.querySelector('input[type="email"], input[name*="email" i]') || el.querySelector('input[type="password"]')) continue;
      const txt = (el.innerText || '').slice(0, 1500);
      if (txt.length > 1500 || !NEWSLETTER.test(txt)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 200 || r.height < 100) continue;
      hide(el); found = true;
    }
    if (found) {
      wallRemovedAt = Date.now();
      try { killWalls(); } catch (e) {}
      chrome.runtime.sendMessage({ type: 'stat', kind: 'annoy' }).catch(() => {});
    }
  };
  const killFloatingVideo = () => {
    if (!isTop || !document.body || scrollY < 300) return;
    for (const v of document.querySelectorAll('video, iframe[src*="player" i], iframe[src*="embed" i]')) {
      let el = v, box = null;
      for (let i = 0; i < 6 && el && el !== document.body; i++, el = el.parentElement) {
        if (getComputedStyle(el).position === 'fixed') { box = el; break; }
      }
      if (!box || hidden.has(box)) continue;
      const r = box.getBoundingClientRect();
      const small = r.width < innerWidth * 0.5 && r.height < innerHeight * 0.5 && r.width > 120;
      const corner = r.bottom > innerHeight * 0.55 || r.top < innerHeight * 0.3;
      if (small && corner) { hide(box); chrome.runtime.sendMessage({ type: 'stat', kind: 'annoy' }).catch(() => {}); }
    }
  };

  /* ---------- 4.8) مسح الصفحة لقواعد الإخفاء العامة (كوكيز/إزعاجات): نرسل أسماء الكلاسات والـID الموجودة فقط ---------- */
  const sentTokens = new Set();
  let surveyFirst = true;
  const survey = () => {
    if (!cfg.survey || !document.documentElement) return;
    const fresh = [];
    for (const el of document.querySelectorAll('[id], [class]')) {
      if (el.id && typeof el.id === 'string') { const k = '#' + el.id; if (!sentTokens.has(k)) { sentTokens.add(k); fresh.push(k); } }
      const cl = el.classList;
      if (cl) for (let i = 0; i < cl.length; i++) { const k = '.' + cl[i]; if (!sentTokens.has(k)) { sentTokens.add(k); fresh.push(k); } }
      if (sentTokens.size > 20000) break;
    }
    if (!fresh.length && !surveyFirst) return;
    chrome.runtime.sendMessage({ type: 'cosmeticSurvey', host, tokens: fresh, first: surveyFirst }).catch(() => {});
    surveyFirst = false;
  };
  let lastSurvey = 0;

  /* ---------- الحلقة الرئيسية (مخففة لتجنب استهلاك المعالج) ---------- */
  let scheduled = false;
  const run = () => {
    scheduled = false;
    try { cleanContainers(); } catch (e) {}
    try { checkNotices(); } catch (e) {}
    if (cfg.annoyances) { try { killNewsletter(); killFloatingVideo(); } catch (e) {} }
    if (Date.now() - lastSurvey > 1200) { lastSurvey = Date.now(); try { survey(); } catch (e) {} }
    try { scanNotices(false); } catch (e) {}
    if (isTop) { try { killWalls(); } catch (e) {} }
    if (isYouTube) { try { ytSkip(); } catch (e) {} }
    else if (cfg.videoAds !== false) { try { skipVideoAds(); } catch (e) {} }
  };
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    setTimeout(run, 250);
  };
  const start = () => {
    window.__gbStarted = true;
    for (const sc of document.querySelectorAll('script[src], iframe[src]')) checkAntiScript(sc);
    run();
    addEventListener('scroll', () => { if (cfg.annoyances) { try { killFloatingVideo(); } catch (e) {} } }, { passive: true });
    new MutationObserver((muts) => {
      for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1) pendingAdded.push(n);
      if (pendingAdded.length > 2000) pendingAdded.splice(0, pendingAdded.length - 2000);
      schedule();
    }).observe(document.documentElement, isYouTube
      ? { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }
      : { childList: true, subtree: true });
    // بعض المواقع تُظهر نافذة الكشف بعد ثوانٍ
    [1500, 4000, 8000, 15000].forEach(t => setTimeout(() => { run(); try { scanNotices(true); } catch (e) {} }, t));
  };

  /* ---------- 5) أداة اختيار عنصر لإخفائه يدويًا ---------- */
  const looksRandom = (v) => /\d{4,}/.test(v) || (v.length >= 10 && /\d/.test(v) && /[a-z]/i.test(v) && !/[-_]/.test(v));
  const rawPath = (el) => {
    if (el.id && !looksRandom(el.id)) return '#' + CSS.escape(el.id);
    const parts = [];
    let cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.body && cur !== document.documentElement && parts.length < 6) {
      if (cur !== el && cur.id && !looksRandom(cur.id)) { parts.unshift('#' + CSS.escape(cur.id)); return parts.join(' > '); }
      let part = cur.tagName.toLowerCase();
      const cls = [...cur.classList].filter(c => !looksRandom(c)).slice(0, 2);
      if (cls.length) part += '.' + cls.map(c => CSS.escape(c)).join('.');
      const parent = cur.parentElement;
      if (parent) {
        const same = [...parent.children].filter(c => c.tagName === cur.tagName);
        if (same.length > 1) part += `:nth-of-type(${same.indexOf(cur) + 1})`;
      }
      parts.unshift(part);
      cur = parent;
    }
    if (cur === document.body) parts.unshift('body');
    return parts.join(' > ');
  };
  // محدد آمن: يجب أن يطابق هذا العنصر وحده، وإلا لا نتعلّمه (حتى لا نخفي أجزاء من الموقع بالخطأ)
  const cssPath = (el) => {
    try {
      const sel = rawPath(el);
      const hits = document.querySelectorAll(sel);
      return hits.length === 1 && hits[0] === el ? sel : '';
    } catch (e) { return ''; }
  };

  const startPicker = (mode) => {
    const report = mode === 'report';
    if (!isTop) return;
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483647;border:2px solid #6c5ce7;background:rgba(108,92,231,.18);border-radius:3px;transition:all .05s';
    const tip = document.createElement('div');
    tip.textContent = report ? 'Click the message that says an ad blocker was detected — Esc to cancel' : 'Click the element to hide — Esc to cancel';
    if (report) tip.style.background = '#b33939';
    chrome.storage.local.get('settings').then(({ settings = {} }) => {
      const ar = settings.lang ? settings.lang === 'ar' : (navigator.language || '').toLowerCase().startsWith('ar');
      if (ar) { tip.textContent = report ? 'اضغط على الرسالة التي تقول إنه تم اكتشاف حاجب الإعلانات — Esc للإلغاء' : 'اضغط على العنصر المراد إخفاؤه — Esc للإلغاء'; tip.dir = 'rtl'; }
    }).catch(() => {});
    tip.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#2d2a4a;color:#fff;font:14px Tahoma,sans-serif;padding:8px 14px;border-radius:8px;pointer-events:none';
    hidden.add(box); hidden.add(tip);   // عناصر واجهتنا لا تُحسب كرسائل كشف
    document.documentElement.append(box, tip);
    let target = null;
    const move = (e) => {
      target = document.elementFromPoint(e.clientX, e.clientY);
      if (!target) return;
      const r = target.getBoundingClientRect();
      Object.assign(box.style, { top: r.top + 'px', left: r.left + 'px', width: r.width + 'px', height: r.height + 'px' });
    };
    const stop = () => {
      box.remove(); tip.remove();
      document.removeEventListener('mousemove', move, true);
      document.removeEventListener('click', click, true);
      document.removeEventListener('keydown', key, true);
    };
    const click = (e) => {
      e.preventDefault(); e.stopPropagation();
      if (target) {
        const sel = cssPath(target) || rawPath(target);
        if (report) {
          // بلاغ يدوي: يُسجَّل كاصطياد، يتعلّم القاعدة، ويرفع مستوى التخفي فورًا
          seen.clear();
          log('manual', (target.innerText || target.tagName).trim().slice(0, 250), sel);
          killWalls();
        } else if (sel) {
          chrome.runtime.sendMessage({ type: 'addCustom', host, selector: sel }).catch(() => {});
        }
        hide(target);
      }
      stop();
    };
    const key = (e) => { if (e.key === 'Escape') stop(); };
    document.addEventListener('mousemove', move, true);
    document.addEventListener('click', click, true);
    document.addEventListener('keydown', key, true);
  };

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg && msg.type === 'toggleFocus' && isTop) { sendResponse({ on: toggleFocus() }); return; }
    if (msg && msg.type === 'focusState' && isTop) { sendResponse({ on: !!focusState }); return; }
    if (msg && msg.type === 'startPicker') startPicker(msg.mode);
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
