/* Sarab — يعمل داخل عالم الصفحة (MAIN) قبل أي سكربت للموقع.
   الهدف: أي طلب إعلاني محجوب يبدو للموقع وكأنه نجح، فلا يكتشف الحاجب. */
(function () {
  'use strict';
  if (window.__gb_once) return;
  Object.defineProperty(window, '__gb_once', { value: true, enumerable: false });

  const AD_DOMAINS = ["2mdn.net", "33across.com", "3lift.com", "4dex.io", "a-ads.com", "ad.gt", "adblade.com", "adcash.com", "adcolony.com", "adform.net", "adfox.ru", "adfox.yandex.ru", "adfstat.yandex.ru", "adhese.com", "adition.com", "admanmedia.com", "adnami.io", "adnium.com", "adnxs.com", "adpushup.com", "adrecover.com", "ads-api.tiktok.com", "ads-api.twitter.com", "ads-sg.tiktok.com", "ads.linkedin.com", "ads.oppomobile.com", "ads.pinterest.com", "ads.tiktok.com", "ads.twitch.tv", "ads.yahoo.com", "ads.youtube.com", "adsafeprotected.com", "adservice.google.com", "adsfs.oppomobile.com", "adskeeper.co.uk", "adskeeper.com", "adsmtag.com", "adsrvr.org", "adsterra.com", "adtago.s3.amazonaws.com", "adtech.yahooinc.com", "adthrive.com", "advertising.com", "advice-ads.s3.amazonaws.com", "adzerk.net", "amazon-adsystem.com", "an.facebook.com", "an.yandex.ru", "aniview.com", "anonymised.io", "api-adservices.apple.com", "api.ad.xiaomi.com", "bdapi-ads.realmemobile.com", "bdapi-in-ads.realmemobile.com", "bidswitch.net", "bidvertiser.com", "blockthrough.com", "business-api.tiktok.com", "casalemedia.com", "click.oneplus.cn", "clickadu.com", "confiant-integrations.net", "connatix.com", "contextweb.com", "countess.twitch.tv", "cpmstar.com", "criteo.com", "criteo.net", "doubleclick.net", "doubleverify.com", "edge.ads.twitch.tv", "exoclick.com", "ezodn.com", "ezoic.net", "fastclick.net", "flashtalking.com", "fundingchoicesmessages.google.com", "fusion-platform.com", "gemini.yahoo.com", "getadmiral.com", "googleadservices.com", "googlesyndication.com", "gumgum.com", "hilltopads.net", "iadsdk.apple.com", "id5-sync.com", "indexww.com", "infolinks.com", "innovid.com", "juicyads.com", "kargo.com", "lijit.com", "lngtd.com", "media.net", "mediavine.com", "mgid.com", "moatads.com", "offerwall.yandex.net", "onclickads.net", "openx.net", "outbrain.com", "pagefair.com", "pagefair.net", "partnerads-test.ysm.yahoo.net", "partnerads.ysm.yahoo.com", "permutive.com", "popads.net", "popcash.net", "primis.tech", "propellerads.com", "pubmatic.com", "quantserve.com", "realsrv.com", "revcontent.com", "richaudience.com", "rlcdn.com", "rubiconproject.com", "samsungads.com", "scorecardresearch.com", "sdkconfig.ad.intl.xiaomi.com", "sdkconfig.ad.xiaomi.com", "seedtag.com", "serving-sys.com", "setupad.net", "sharethrough.com", "smartadserver.com", "sovrn.com", "spotx.tv", "spotxchange.com", "springserve.com", "taboola.com", "teads.tv", "trafficjunky.net", "trafficstars.com", "triplelift.com", "tsyndicate.com", "undertone.com", "unityads.unity3d.com", "vidazoo.com", "yieldlove.com", "yieldmo.com", "zedo.com"];
  const isAdHost = (h) => {
    h = (h || '').toLowerCase();
    for (const d of AD_DOMAINS) if (h === d || h.endsWith('.' + d)) return true;
    return false;
  };
  /* Admiral: يخفي نفسه خلف دومينات عشوائية (مثل gladysway.com) تتغير من موقع لآخر.
     نتعرّف عليه من بصمته: الصفحة تعرّف window.admiral أو تخزّن المفتاح v4ac1eiZr0،
     وسكربته من دومين خارجي بمسار عشوائي طويل. */
  const ADM_PATH = /^\/(static\/)?[a-z0-9]{24,}(\.js)?$/i;
  const siteRoot = location.hostname.replace(/^www\./, '');
  const admiralActive = () => {
    if (typeof window.admiral === 'function') return true;
    try { return localStorage.getItem('v4ac1eiZr0') !== null; } catch (e) { return false; }
  };
  const isAdmiralUrl = (u) => {
    try {
      const x = new URL(u, location.href);
      if (x.hostname === siteRoot || x.hostname.endsWith('.' + siteRoot)) return false;
      return ADM_PATH.test(x.pathname) && admiralActive();
    } catch (e) { return false; }
  };
  const isAdUrl = (u) => {
    try { return isAdHost(new URL(u, location.href).hostname) || isAdmiralUrl(u); } catch (e) { return false; }
  };

  /* إبلاغ السكربت المعزول عن أي محاولة كشف (اسم حدث غير معروف للمواقع) */
  const GB_EVT = '__gb_ev_7f3a91';
  const report = (type, detail) => {
    try { document.dispatchEvent(new CustomEvent(GB_EVT, { detail: JSON.stringify({ type, detail: String(detail || '').slice(0, 300) }) })); } catch (e) {}
  };

  // Proxy يحافظ على أن toString() ترجع "[native code]" فلا يكتشف الموقع التعديل
  const hook = (obj, key, handler) => {
    const orig = obj[key];
    if (typeof orig !== 'function') return;
    obj[key] = new Proxy(orig, handler);
  };

  /* 1) fetch: طلبات الإعلانات ترجع 200 فارغة بدل الفشل */
  hook(window, 'fetch', {
    apply(target, thisArg, args) {
      const req = args[0];
      const url = typeof req === 'string' ? req : (req && req.url) || String(req);
      if (isAdUrl(url)) {
        return Promise.resolve(new Response('', { status: 200, statusText: 'OK', headers: { 'Content-Type': 'text/plain' } }));
      }
      return Reflect.apply(target, thisArg, args);
    }
  });

  /* 2) XMLHttpRequest: نفس الفكرة */
  const X = XMLHttpRequest.prototype;
  const fakeXhr = new WeakSet();
  hook(X, 'open', {
    apply(target, xhr, args) {
      if (isAdUrl(args[1])) fakeXhr.add(xhr); else fakeXhr.delete(xhr);
      return Reflect.apply(target, xhr, args);
    }
  });
  hook(X, 'send', {
    apply(target, xhr, args) {
      if (!fakeXhr.has(xhr)) return Reflect.apply(target, xhr, args);
      const def = (k, v) => Object.defineProperty(xhr, k, { configurable: true, get: () => v });
      setTimeout(() => {
        def('readyState', 4); def('status', 200); def('statusText', 'OK');
        def('responseText', ''); def('response', ''); def('responseURL', '');
        for (const t of ['readystatechange', 'load', 'loadend']) {
          try { xhr.dispatchEvent(new Event(t)); } catch (e) {}
        }
      }, 10);
    }
  });

  /* 3) navigator.sendBeacon للإعلانات/التتبع: نُرجع true */
  if (navigator.sendBeacon) {
    hook(Navigator.prototype, 'sendBeacon', {
      apply(target, thisArg, args) { return isAdUrl(args[0]) ? true : Reflect.apply(target, thisArg, args); }
    });
  }

  /* 3.5) منع تحميل سكربت Admiral: نستبدل مصدره بسكربت فارغ يُحمَّل "بنجاح" ونُبلغ عن دومينه ليُتعلَّم */
  const EMPTY_JS = 'data:text/javascript,';
  const neutralizeSrc = (val) => {
    if (typeof val === 'string' && isAdmiralUrl(val)) {
      try { const x = new URL(val, location.href); report('anti_script', 'https://' + x.hostname + x.pathname + ' (Admiral)'); } catch (e) {}
      return EMPTY_JS;
    }
    return val;
  };
  (function () {
    const d = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src');
    if (d && d.set) {
      const setter = new Proxy(d.set, { apply(t, th, a) { a[0] = neutralizeSrc(a[0]); return Reflect.apply(t, th, a); } });
      Object.defineProperty(HTMLScriptElement.prototype, 'src', { configurable: d.configurable, enumerable: d.enumerable, get: d.get, set: setter });
    }
    hook(Element.prototype, 'setAttribute', {
      apply(t, el, a) {
        if (el instanceof HTMLScriptElement && String(a[0]).toLowerCase() === 'src') a[1] = neutralizeSrc(a[1]);
        return Reflect.apply(t, el, a);
      }
    });
  })();

  /* 4) مكتبات كشف الحاجب المعروفة — نزرع نسخة تقول "لا يوجد حاجب" إن لم يعرّفها الموقع */
  (function fab() {
    function Fab() { this._ok = []; }
    const p = Fab.prototype;
    p.setOption = function () { return this; };
    p.onDetected = function () { report('detector_lib', 'FuckAdBlock/BlockAdBlock (inline)'); return this; };
    p.onNotDetected = function (fn) { if (typeof fn === 'function') { this._ok.push(fn); setTimeout(fn, 1); } return this; };
    p.on = function (d, fn) { if (d) { report('detector_lib', 'FuckAdBlock/BlockAdBlock (inline)'); return this; } return this.onNotDetected(fn); };
    p.check = function () { for (const fn of this._ok) setTimeout(fn, 1); return true; };
    p.emitEvent = function () { this.check(); return this; };
    p.clearEvent = function () { this._ok = []; return this; };
    const inst = new Fab();
    const define = (name, val) => {
      if (name in window) return;
      try { Object.defineProperty(window, name, { configurable: true, writable: true, value: val }); } catch (e) {}
    };
    define('fuckAdBlock', inst); define('blockAdBlock', inst); define('sniffAdBlock', inst);
    define('FuckAdBlock', Fab); define('BlockAdBlock', Fab);
  })();

  /* 4.5) رصد فحص "الطُعم": الموقع يقيس عنصرًا فارغًا اسمه ad/adsbox ليعرف هل أُخفي */
  const BAIT_RE = /(^|[\s_-])(ad|ads|adsbox|ad-?banner|adbanner|adsbygoogle|advert|advertisement|sponsor(ed)?|banner[_-]?ad|pub_300x250|textads?|ad-?placement|ad-?zone)([\s_-]|$)/i;
  let baitReported = false;
  const checkBait = (el) => {
    if (baitReported || !el || el.nodeType !== 1 || el.firstElementChild) return;
    const sig = (el.getAttribute('class') || '') + ' ' + (el.id || '');
    if (!BAIT_RE.test(sig)) return;
    baitReported = true;
    report('bait_probe', '<' + el.tagName.toLowerCase() + (el.id ? ' id="' + el.id + '"' : '') + (el.getAttribute('class') ? ' class="' + el.getAttribute('class') + '"' : '') + '>');
  };
  const hookGetter = (proto, prop) => {
    const d = Object.getOwnPropertyDescriptor(proto, prop);
    if (!d || !d.get) return;
    const g = new Proxy(d.get, { apply(t, th, a) { if (!baitReported) checkBait(th); return Reflect.apply(t, th, a); } });
    Object.defineProperty(proto, prop, { configurable: d.configurable, enumerable: d.enumerable, get: g, set: d.set });
  };
  for (const prop of ['offsetHeight', 'offsetWidth', 'offsetParent', 'clientHeight']) hookGetter(HTMLElement.prototype, prop);
  hook(window, 'getComputedStyle', { apply(t, th, a) { if (!baitReported) checkBait(a[0]); return Reflect.apply(t, th, a); } });

  /* 5) يوتيوب: حذف بيانات الإعلانات من استجابة المشغّل قبل أن يقرأها */
  if (/(^|\.)youtube\.com$/.test(location.hostname)) {
    const AD_KEYS = ['adPlacements', 'playerAds', 'adSlots', 'adBreakHeartbeatParams'];
    const prune = (o) => {
      if (!o || typeof o !== 'object') return o;
      for (const k of AD_KEYS) if (k in o) { try { delete o[k]; } catch (e) {} }
      if (o.playerResponse) prune(o.playerResponse);
      return o;
    };
    hook(JSON, 'parse', { apply(t, th, a) { return prune(Reflect.apply(t, th, a)); } });
    hook(Response.prototype, 'json', {
      apply(t, th, a) { return Reflect.apply(t, th, a).then(prune); }
    });
    let ytResp;
    try {
      Object.defineProperty(window, 'ytInitialPlayerResponse', {
        configurable: true,
        get() { return ytResp; },
        set(v) { ytResp = prune(v); }
      });
    } catch (e) {}
  }
})();
