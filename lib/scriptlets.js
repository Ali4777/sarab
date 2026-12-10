/* Sarab — مكتبة السكربتات المضادة (Scriptlets).
   دالة واحدة مكتفية بذاتها تُحقن داخل عالم الصفحة (MAIN) عبر chrome.scripting.executeScript
   مع قائمة الأوامر الخاصة بالموقع. تدعم أشهر أوامر uBlock Origin / AdGuard / ABP المستخدمة
   لتعطيل كشف الحاجب وإزالة الإزعاجات. أي أمر غير معروف يُتجاهل بأمان. */
function sarabRunScriptlets(list) {
  'use strict';
  if (!Array.isArray(list) || !list.length) return 0;
  const W = window;
  let ran;
  try {
    ran = W.__sarabSl;
    if (!ran) { ran = new Set(); Object.defineProperty(W, '__sarabSl', { value: ran, enumerable: false }); }
  } catch (e) { ran = new Set(); }

  const MAGIC = 'SarabAbort' + Math.random().toString(36).slice(2, 8);
  const SKIP = {};
  const ALIAS = {
    'set': 'set-constant', 'set-constant': 'set-constant', 'override-property-read': 'set-constant',
    'aopr': 'abort-on-property-read', 'abort-on-property-read': 'abort-on-property-read',
    'aopw': 'abort-on-property-write', 'abort-on-property-write': 'abort-on-property-write',
    'acs': 'abort-current-script', 'acis': 'abort-current-script', 'abort-current-script': 'abort-current-script', 'abort-current-inline-script': 'abort-current-script',
    'aost': 'abort-on-stack-trace', 'abort-on-stack-trace': 'abort-on-stack-trace',
    'json-prune': 'json-prune',
    'nostif': 'no-settimeout-if', 'no-settimeout-if': 'no-settimeout-if', 'prevent-settimeout': 'no-settimeout-if', 'settimeout-defuser': 'no-settimeout-if',
    'nosiif': 'no-setinterval-if', 'no-setinterval-if': 'no-setinterval-if', 'prevent-setinterval': 'no-setinterval-if', 'setinterval-defuser': 'no-setinterval-if',
    'aeld': 'addeventlistener-defuser', 'addeventlistener-defuser': 'addeventlistener-defuser', 'prevent-addeventlistener': 'addeventlistener-defuser',
    'no-fetch-if': 'prevent-fetch', 'prevent-fetch': 'prevent-fetch',
    'no-xhr-if': 'prevent-xhr', 'prevent-xhr': 'prevent-xhr',
    'ra': 'remove-attr', 'remove-attr': 'remove-attr', 'rc': 'remove-class', 'remove-class': 'remove-class',
    'nowoif': 'prevent-window-open', 'no-window-open-if': 'prevent-window-open', 'window.open-defuser': 'prevent-window-open', 'prevent-window-open': 'prevent-window-open',
    'nano-stb': 'nano-settimeout-booster', 'nano-settimeout-booster': 'nano-settimeout-booster', 'adjust-settimeout': 'nano-settimeout-booster',
    'nano-sib': 'nano-setinterval-booster', 'nano-setinterval-booster': 'nano-setinterval-booster', 'adjust-setinterval': 'nano-setinterval-booster',
    'noeval': 'noeval-if', 'noeval-if': 'noeval-if', 'prevent-eval-if': 'noeval-if',
    'set-local-storage-item': 'set-local-storage-item', 'set-session-storage-item': 'set-session-storage-item',
    'window.name-defuser': 'window-name-defuser', 'remove-node-text': 'remove-node-text', 'rmnt': 'remove-node-text'
  };

  /* ---------- أدوات ---------- */
  const toRe = (s) => {
    if (s === undefined || s === null || s === '' || s === '*') return /^/;
    const m = /^\/(.+)\/([gimsuy]*)$/.exec(s);
    if (m) { try { return new RegExp(m[1], m[2].replace('g', '')); } catch (e) { return /$^/; } }
    return new RegExp(String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  };
  const needleTest = (needle, text) => {
    if (needle === undefined || needle === '' || needle === '*') return true;
    const not = String(needle).startsWith('!');
    const r = toRe(not ? needle.slice(1) : needle).test(String(text));
    return not ? !r : r;
  };
  const delayTest = (want, d) => {
    if (want === undefined || want === '' || want === '*') return true;
    const not = want.startsWith('!');
    const n = parseInt(not ? want.slice(1) : want, 10);
    if (isNaN(n)) return true;
    const r = Number(d) === n;
    return not ? !r : r;
  };
  const constValue = (v) => {
    switch (v) {
      case 'undefined': return undefined;
      case 'false': return false;
      case 'true': return true;
      case 'null': return null;
      case "''": case '""': case 'emptyStr': case '': return '';
      case 'noopFunc': return function () {};
      case 'trueFunc': return function () { return true; };
      case 'falseFunc': return function () { return false; };
      case 'throwFunc': return function () { throw new Error(MAGIC); };
      case 'noopPromiseResolve': return function () { return Promise.resolve(new Response('')); };
      case 'noopPromiseReject': return function () { return Promise.reject(new Error(MAGIC)); };
      case 'emptyObj': case '{}': return {};
      case 'emptyArr': case '[]': return [];
      case 'yes': case 'no': case 'on': case 'off': case 'ok': case 'accept': case 'reject': case 'accepted': case 'rejected': return v;
    }
    if (/^-?\d+(\.\d+)?$/.test(v) && Math.abs(Number(v)) <= 0x7FFF) return Number(v);
    return SKIP;
  };
  const hook = (obj, key, handler) => {
    if (!obj) return;
    const o = obj[key];
    if (typeof o !== 'function') return;
    try { obj[key] = new Proxy(o, handler); } catch (e) {}
  };
  // يربط خاصية في سلسلة (a.b.c) حتى لو لم تُعرَّف بعد
  const trapChain = (root, chain, makeDesc) => {
    const parts = String(chain).split('.');
    const walk = (owner, idx) => {
      if (!owner || (typeof owner !== 'object' && typeof owner !== 'function')) return;
      const prop = parts[idx];
      if (idx === parts.length - 1) {
        let cur = owner[prop];
        const d = makeDesc(() => cur, (v) => { cur = v; });
        try { Object.defineProperty(owner, prop, Object.assign({ configurable: true, enumerable: true }, d)); } catch (e) {}
        return;
      }
      let cur = owner[prop];
      if (cur && (typeof cur === 'object' || typeof cur === 'function')) { walk(cur, idx + 1); }
      try {
        Object.defineProperty(owner, prop, {
          configurable: true, enumerable: true,
          get() { return cur; },
          set(v) { cur = v; if (v && (typeof v === 'object' || typeof v === 'function')) walk(v, idx + 1); }
        });
      } catch (e) {}
    };
    walk(root, 0);
  };
  const abortErr = () => new ReferenceError(MAGIC);
  try {
    W.addEventListener('error', (e) => { if (String(e && e.message || '').includes(MAGIC)) e.preventDefault(); }, true);
    W.addEventListener('unhandledrejection', (e) => { if (String(e && e.reason && e.reason.message || '').includes(MAGIC)) e.preventDefault(); }, true);
  } catch (e) {}
  const onDom = (fn) => {
    const run = () => { try { fn(); } catch (e) {} };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true }); else run();
    let n = 0;
    const mo = new MutationObserver(() => { if (++n > 2000) mo.disconnect(); run(); });
    const start = () => mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
    if (document.documentElement) start(); else document.addEventListener('readystatechange', start, { once: true });
  };
  const pruneObj = (obj, paths) => {
    let hit = false;
    const del = (o, segs) => {
      if (!o || typeof o !== 'object') return;
      const [h, ...rest] = segs;
      if (h === '[]' || h === '[-]' || h === '*') { for (const k of Object.keys(o)) { if (rest.length) del(o[k], rest); else { delete o[k]; hit = true; } } return; }
      if (!(h in o)) return;
      if (!rest.length) { delete o[h]; hit = true; return; }
      del(o[h], rest);
    };
    for (const p of paths) del(obj, p.split('.'));
    return hit;
  };
  const hasPath = (obj, path) => {
    let o = obj;
    for (const seg of path.split('.')) { if (!o || typeof o !== 'object' || !(seg in o)) return false; o = o[seg]; }
    return true;
  };

  /* ---------- الأوامر ---------- */
  const S = {
    'set-constant'(chain, raw) {
      const v = constValue(raw);
      if (v === SKIP || !chain) return;
      trapChain(W, chain, () => ({ get: () => v, set: () => {} }));
    },
    'abort-on-property-read'(chain) {
      if (!chain) return;
      trapChain(W, chain, () => ({ get: () => { throw abortErr(); }, set: () => {} }));
    },
    'abort-on-property-write'(chain) {
      if (!chain) return;
      trapChain(W, chain, (get) => ({ get, set: () => { throw abortErr(); } }));
    },
    'abort-current-script'(chain, needle, ctx) {
      if (!chain) return;
      const thisScript = document.currentScript;
      const check = () => {
        const s = document.currentScript;
        if (!s || s === thisScript || !(s instanceof HTMLScriptElement)) return;
        const text = s.src ? s.src + '\n' + s.textContent : s.textContent;
        if (needle && !needleTest(needle, text)) return;
        if (ctx && !needleTest(ctx, s.src || '')) return;
        throw abortErr();
      };
      trapChain(W, chain, (get, set) => ({ get() { check(); return get(); }, set(v) { check(); set(v); } }));
    },
    'abort-on-stack-trace'(chain, needle) {
      if (!chain) return;
      const check = () => { const st = new Error().stack || ''; if (needleTest(needle, st)) throw abortErr(); };
      trapChain(W, chain, (get, set) => ({ get() { check(); return get(); }, set(v) { check(); set(v); } }));
    },
    'json-prune'(prune, required) {
      if (!prune) return;
      const paths = prune.split(/\s+/).filter(Boolean);
      const req = (required || '').split(/\s+/).filter(Boolean);
      const apply = (o) => { if (o && typeof o === 'object' && req.every(r => hasPath(o, r))) pruneObj(o, paths); return o; };
      hook(JSON, 'parse', { apply(t, th, a) { return apply(Reflect.apply(t, th, a)); } });
      if (W.Response) hook(Response.prototype, 'json', { apply(t, th, a) { return Reflect.apply(t, th, a).then(apply); } });
    },
    'no-settimeout-if'(needle, delay) {
      hook(W, 'setTimeout', {
        apply(t, th, a) {
          const code = typeof a[0] === 'function' ? Function.prototype.toString.call(a[0]) : String(a[0]);
          if (needleTest(needle, code) && delayTest(delay, a[1])) return 0;
          return Reflect.apply(t, th, a);
        }
      });
    },
    'no-setinterval-if'(needle, delay) {
      hook(W, 'setInterval', {
        apply(t, th, a) {
          const code = typeof a[0] === 'function' ? Function.prototype.toString.call(a[0]) : String(a[0]);
          if (needleTest(needle, code) && delayTest(delay, a[1])) return 0;
          return Reflect.apply(t, th, a);
        }
      });
    },
    'addeventlistener-defuser'(type, needle) {
      hook(EventTarget.prototype, 'addEventListener', {
        apply(t, th, a) {
          const fn = a[1];
          const code = typeof fn === 'function' ? Function.prototype.toString.call(fn) : (fn && fn.handleEvent ? String(fn.handleEvent) : String(fn));
          if (needleTest(type, a[0]) && needleTest(needle, code)) return undefined;
          return Reflect.apply(t, th, a);
        }
      });
    },
    'prevent-fetch'(props) {
      const conds = String(props || '').split(/\s+/).filter(Boolean).map(p => { const i = p.indexOf(':'); return i > 0 ? [p.slice(0, i), p.slice(i + 1)] : ['url', p]; });
      hook(W, 'fetch', {
        apply(t, th, a) {
          const req = a[0], init = a[1] || {};
          const info = { url: typeof req === 'string' ? req : (req && req.url) || String(req), method: (init.method || (req && req.method) || 'GET') };
          if (conds.length && conds.every(([k, v]) => needleTest(v, info[k] !== undefined ? info[k] : ''))) {
            return Promise.resolve(new Response('', { status: 200, statusText: 'OK' }));
          }
          return Reflect.apply(t, th, a);
        }
      });
    },
    'prevent-xhr'(props) {
      const conds = String(props || '').split(/\s+/).filter(Boolean).map(p => { const i = p.indexOf(':'); return i > 0 ? [p.slice(0, i), p.slice(i + 1)] : ['url', p]; });
      const flagged = new WeakSet();
      hook(XMLHttpRequest.prototype, 'open', {
        apply(t, xhr, a) {
          const info = { method: a[0], url: String(a[1]) };
          if (conds.length && conds.every(([k, v]) => needleTest(v, info[k] !== undefined ? info[k] : ''))) flagged.add(xhr); else flagged.delete(xhr);
          return Reflect.apply(t, xhr, a);
        }
      });
      hook(XMLHttpRequest.prototype, 'send', {
        apply(t, xhr, a) {
          if (!flagged.has(xhr)) return Reflect.apply(t, xhr, a);
          const def = (k, v) => Object.defineProperty(xhr, k, { configurable: true, get: () => v });
          setTimeout(() => {
            def('readyState', 4); def('status', 200); def('statusText', 'OK'); def('responseText', ''); def('response', '');
            for (const ev of ['readystatechange', 'load', 'loadend']) { try { xhr.dispatchEvent(new Event(ev)); } catch (e) {} }
          }, 1);
        }
      });
    },
    'remove-attr'(attrs, selector) {
      const list = String(attrs || '').split(/\s*\|\s*/).filter(Boolean);
      if (!list.length) return;
      const sel = selector || list.map(a => `[${CSS.escape(a)}]`).join(',');
      onDom(() => { for (const el of document.querySelectorAll(sel)) for (const a of list) if (el.hasAttribute(a)) el.removeAttribute(a); });
    },
    'remove-class'(classes, selector) {
      const list = String(classes || '').split(/\s*\|\s*/).filter(Boolean);
      if (!list.length) return;
      const sel = selector || list.map(c => '.' + CSS.escape(c)).join(',');
      onDom(() => { for (const el of document.querySelectorAll(sel)) for (const c of list) if (el.classList.contains(c)) el.classList.remove(c); });
    },
    'prevent-window-open'(needle) {
      hook(W, 'open', {
        apply(t, th, a) {
          if (needleTest(needle, a[0] || '')) return null;
          return Reflect.apply(t, th, a);
        }
      });
    },
    'nano-settimeout-booster'(needle, delay, boost) {
      const d = delay ? parseInt(delay, 10) : 1000, b = boost ? parseFloat(boost) : 0.05;
      hook(W, 'setTimeout', {
        apply(t, th, a) {
          const code = typeof a[0] === 'function' ? Function.prototype.toString.call(a[0]) : String(a[0]);
          if (needleTest(needle, code) && (isNaN(d) || Number(a[1]) === d)) a[1] = Math.max(0, Number(a[1]) * b);
          return Reflect.apply(t, th, a);
        }
      });
    },
    'nano-setinterval-booster'(needle, delay, boost) {
      const d = delay ? parseInt(delay, 10) : 1000, b = boost ? parseFloat(boost) : 0.05;
      hook(W, 'setInterval', {
        apply(t, th, a) {
          const code = typeof a[0] === 'function' ? Function.prototype.toString.call(a[0]) : String(a[0]);
          if (needleTest(needle, code) && (isNaN(d) || Number(a[1]) === d)) a[1] = Math.max(1, Number(a[1]) * b);
          return Reflect.apply(t, th, a);
        }
      });
    },
    'noeval-if'(needle) {
      hook(W, 'eval', { apply(t, th, a) { if (needleTest(needle, a[0])) return undefined; return Reflect.apply(t, th, a); } });
    },
    'set-local-storage-item'(key, value) { S.__storage(W.localStorage, key, value); },
    'set-session-storage-item'(key, value) { S.__storage(W.sessionStorage, key, value); },
    __storage(store, key, value) {
      if (!key) return;
      try {
        if (value === '$remove$') { store.removeItem(key); return; }
        const v = constValue(value);
        if (v === SKIP) return;
        store.setItem(key, typeof v === 'object' ? JSON.stringify(v) : String(v));
      } catch (e) {}
    },
    'window-name-defuser'() { try { if (W === W.top) W.name = ''; } catch (e) {} },
    'remove-node-text'(nodeName, needle) {
      if (!needle) return;
      onDom(() => {
        for (const el of document.querySelectorAll(nodeName === '#text' ? 'body *' : nodeName || 'script')) {
          if (nodeName === '#text') continue;
          if (needleTest(needle, el.textContent)) el.textContent = '';
        }
      });
    }
  };

  let count = 0;
  for (const entry of list) {
    if (!Array.isArray(entry) || !entry.length) continue;
    const key = JSON.stringify(entry);
    if (ran.has(key)) continue;
    ran.add(key);
    const name = ALIAS[String(entry[0]).replace(/\.js$/, '').toLowerCase()];
    if (!name || !S[name]) continue;
    try { S[name](...entry.slice(1)); count++; } catch (e) {}
  }
  return count;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { sarabRunScriptlets };
