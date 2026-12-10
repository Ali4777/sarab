/* Sarab — محوّل قوائم الحجب (صيغة Adblock Plus / uBlock / AdGuard) إلى قواعد declarativeNetRequest
   وقواعد إخفاء خاصة بكل موقع. يعمل في الـService Worker وفي Node للاختبار. */
(function (root) {
  'use strict';

  const TYPE_MAP = {
    script: 'script', image: 'image', stylesheet: 'stylesheet', css: 'stylesheet', object: 'object',
    xmlhttprequest: 'xmlhttprequest', xhr: 'xmlhttprequest', subdocument: 'sub_frame', frame: 'sub_frame',
    ping: 'ping', beacon: 'ping', media: 'media', font: 'font', websocket: 'websocket', other: 'other'
  };
  // خيارات نتجاهلها بأمان (لا تغيّر معنى الحجب)
  const HARMLESS_OPTS = new Set(['match-case', 'important', 'third-party', '3p', '~third-party', 'first-party', '1p',
    '~first-party', 'all', 'popup', 'xhr', 'strict3p', 'strict1p']);
  // خيارات لا نستطيع تمثيلها: نتخطى الفلتر كاملًا حتى لا نكسر المواقع
  const PROCEDURAL = /:(has-text|-abp-|upward|xpath|remove|style|matches-css|min-text-length|watch-attr|others|matches-path|matches-attr|if|if-not|nth-ancestor|contains|matches-media|remove-attr|remove-class|shadow)\(|:-abp-/i;
  const DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/;
  const ASCII_RE = /^[\x21-\x7e]+$/;

  const okDomain = (d) => DOMAIN_RE.test(d) && d.length < 254;

  function parseDomainOpt(v) {
    const inc = [], exc = [];
    for (let d of v.split('|')) {
      d = d.trim().toLowerCase();
      if (!d) continue;
      if (d.startsWith('~')) { d = d.slice(1); if (okDomain(d)) exc.push(d); }
      else if (okDomain(d)) inc.push(d);
      else return null; // wildcard (google.*) أو صيغة غير مدعومة
    }
    return { inc, exc };
  }

  function parseCosmetic(line, sep, out) {
    const i = line.indexOf(sep);
    const doms = line.slice(0, i).trim().toLowerCase();
    const sel = line.slice(i + sep.length).trim();
    if (!sel || sel.length > 1000 || PROCEDURAL.test(sel) || sel.startsWith('+js') || sel.startsWith('^')) return;
    if (/[{}]/.test(sel)) return;
    const isExc = sep === '#@#';
    if (!doms) {
      if (!isExc) out.generic.push(sel);
      return;
    }
    for (const d of doms.split(',')) {
      const dd = d.trim();
      if (!dd || dd.startsWith('~') || !okDomain(dd)) continue;
      const map = isExc ? out.cosmeticExc : out.cosmetic;
      (map[dd] = map[dd] || []).push(sel);
    }
  }

  /* ---------- السكربتات المضادة (Scriptlets) ----------
     uBlock:  example.com##+js(set-constant, adBlocked, false)
     استثناء: example.com#@#+js(set-constant, adBlocked, false)
     ABP:     example.com#$#abort-on-property-read adsBlocked; override-property-read canRunAds true */
  const ABP_SNIPPETS = {
    'abort-on-property-read': 'abort-on-property-read', 'abort-on-property-write': 'abort-on-property-write',
    'abort-current-inline-script': 'abort-current-script', 'override-property-read': 'set-constant',
    'json-prune': 'json-prune', 'prevent-listener': 'addEventListener-defuser', 'abort-on-iframe-property-read': null
  };
  function scriptletDomains(doms) {
    const list = [];
    for (const d of doms.split(',')) {
      const dd = d.trim().toLowerCase();
      if (!dd || dd.startsWith('~')) continue;
      if (!okDomain(dd)) return null;          // wildcard (example.*) غير مدعوم
      list.push(dd);
    }
    return list.length ? list : null;
  }
  function splitUboArgs(inner) {
    const args = [];
    let cur = '', i = 0;
    while (i < inner.length) {
      const c = inner[i];
      if (c === '\\' && inner[i + 1] === ',') { cur += ','; i += 2; continue; }
      if (c === ',') { args.push(cur.trim()); cur = ''; i++; continue; }
      cur += c; i++;
    }
    args.push(cur.trim());
    return args.map(a => (/^(['"]).*\1$/.test(a) ? a.slice(1, -1) : a));
  }
  function parseUboScriptlet(line, isExc, out) {
    const sep = isExc ? '#@#+js(' : '##+js(';
    const i = line.indexOf(sep);
    if (!line.endsWith(')')) return;
    const doms = scriptletDomains(line.slice(0, i));
    if (!doms) { out.stats.skipped++; return; }
    const inner = line.slice(i + sep.length, -1);
    if (!inner) return;
    const args = splitUboArgs(inner);
    args[0] = args[0].replace(/\.js$/, '');
    if (args[0].startsWith('trusted-')) { out.stats.skipped++; return; }
    const map = isExc ? out.scriptletExc : out.scriptlets;
    for (const d of doms) (map[d] = map[d] || []).push(isExc ? JSON.stringify(args) : args);
  }
  function tokenizeAbp(cmd) {
    const out = []; let cur = '', q = null;
    for (let i = 0; i < cmd.length; i++) {
      const c = cmd[i];
      if (q) { if (c === '\\' && i + 1 < cmd.length) { cur += cmd[++i]; } else if (c === q) q = null; else cur += c; continue; }
      if (c === "'" || c === '"') { q = c; continue; }
      if (/\s/.test(c)) { if (cur) { out.push(cur); cur = ''; } continue; }
      cur += c;
    }
    if (cur) out.push(cur);
    return out;
  }
  function parseAbpSnippet(line, out) {
    const i = line.indexOf('#$#');
    const doms = scriptletDomains(line.slice(0, i));
    if (!doms) { out.stats.skipped++; return; }
    for (const part of line.slice(i + 3).split(';')) {
      const toks = tokenizeAbp(part.trim());
      if (!toks.length) continue;
      const name = ABP_SNIPPETS[toks[0]];
      if (!name) { out.stats.skipped++; continue; }
      const args = [name, ...toks.slice(1)];
      for (const d of doms) (out.scriptlets[d] = out.scriptlets[d] || []).push(args);
    }
  }

  function parseNetwork(raw, out) {
    let line = raw, allow = false;
    if (line.startsWith('@@')) { allow = true; line = line.slice(2); }
    if (line.startsWith('/') && /\/(\$.*)?$/.test(line) && line.length > 2 && !line.startsWith('//')) {
      // فلتر Regex: نتخطاه (Chrome يحدّ عددها بـ1000)
      const m = line.match(/^\/.*\/(\$.*)?$/);
      if (m) { out.stats.skipped++; return; }
    }
    let pattern = line, opts = [];
    const di = line.lastIndexOf('$');
    if (di > 0 && !/^\/.*\/$/.test(line)) {
      const tail = line.slice(di + 1);
      if (/^[\w~,=|.\-*:/]+$/.test(tail)) { pattern = line.slice(0, di); opts = tail.split(',').map(s => s.trim()).filter(Boolean); }
    }
    const rule = { urlFilter: pattern };
    const types = [], exTypes = [];
    let popupOnly = false, important = false;
    for (const o of opts) {
      const lo = o.toLowerCase();
      const neg = lo.startsWith('~');
      const base = neg ? lo.slice(1) : lo;
      if (base === 'third-party' || base === '3p') { rule.domainType = neg ? 'firstParty' : 'thirdParty'; continue; }
      if (base === 'first-party' || base === '1p') { rule.domainType = neg ? 'thirdParty' : 'firstParty'; continue; }
      if (lo === 'match-case') { rule.isUrlFilterCaseSensitive = true; continue; }
      if (lo === 'important') { important = true; continue; }
      if (lo === 'all') continue;
      if (lo === 'popup') { popupOnly = true; continue; }
      if (lo.startsWith('domain=') || lo.startsWith('from=')) {
        const d = parseDomainOpt(o.slice(o.indexOf('=') + 1));
        if (!d) { out.stats.skipped++; return; }
        if (d.inc.length) rule.initiatorDomains = d.inc;
        if (d.exc.length) rule.excludedInitiatorDomains = d.exc;
        continue;
      }
      if (TYPE_MAP[base]) { (neg ? exTypes : types).push(TYPE_MAP[base]); continue; }
      // document / elemhide / generichide / csp / redirect / removeparam ... → غير مدعوم
      out.stats.skipped++;
      return;
    }
    if (popupOnly && !types.length) {
      const m = pattern.match(/^\|\|([a-z0-9.-]+)\^?$/i);
      if (m && okDomain(m[1].toLowerCase()) && !allow) out.popupDomains.push(m[1].toLowerCase());
      return;
    }
    if (types.length) rule.resourceTypes = [...new Set(types)];
    if (exTypes.length) rule.excludedResourceTypes = [...new Set(exTypes)];

    // فلتر دومين كامل: ||example.com^ بدون قيود → يُجمع في قائمة دومينات (أسرع وأقل عددًا)
    const dm = pattern.match(/^\|\|([a-z0-9.-]+)\^?\|?$/i);
    const unrestricted = !rule.resourceTypes && !rule.excludedResourceTypes && !rule.initiatorDomains &&
      !rule.excludedInitiatorDomains && rule.domainType !== 'firstParty';
    if (dm && unrestricted && okDomain(dm[1].toLowerCase())) {
      (allow ? out.allowDomains : out.domains).push(dm[1].toLowerCase());
      return;
    }
    if (!pattern || pattern === '*' || pattern === '|' || !ASCII_RE.test(pattern) || pattern.length > 400) { out.stats.skipped++; return; }
    if (!pattern.startsWith('||') && !pattern.startsWith('|') && pattern.replace(/[*^|]/g, '').length < 5) { out.stats.skipped++; return; }
    if (important) rule.important = true;
    (allow ? out.allowRules : out.urlRules).push(rule);
  }

  function parseList(text) {
    const out = {
      domains: [], allowDomains: [], urlRules: [], allowRules: [], popupDomains: [],
      cosmetic: {}, cosmeticExc: {}, generic: [], scriptlets: {}, scriptletExc: {}, stats: { lines: 0, skipped: 0, scriptlets: 0 }
    };
    const lines = text.split(/\r?\n/);
    for (let line of lines) {
      line = line.trim();
      if (!line || line.startsWith('!') || line.startsWith('[')) continue;
      out.stats.lines++;
      if (line.includes('##+js(')) { parseUboScriptlet(line, false, out); out.stats.scriptlets++; continue; }
      if (line.includes('#@#+js(')) { parseUboScriptlet(line, true, out); continue; }
      if (line.includes('#$#') && !line.includes('#$#/')) { parseAbpSnippet(line, out); out.stats.scriptlets++; continue; }
      if (/#[?$%]#|#@[?$%]#|\$\$|#\+js|##\^/.test(line)) { out.stats.skipped++; continue; }
      if (line.includes('#@#')) { parseCosmetic(line, '#@#', out); continue; }
      if (line.includes('##')) { parseCosmetic(line, '##', out); continue; }
      if (line.startsWith('#') ) { out.stats.skipped++; continue; } // hosts-file comments
      // صيغة hosts: 0.0.0.0 domain
      // صيغة "دومين في كل سطر" (مثل قائمة التصيّد)
      if (/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i.test(line) && okDomain(line.toLowerCase())) { out.domains.push(line.toLowerCase()); continue; }
      const hm = line.match(/^(?:0\.0\.0\.0|127\.0\.0\.1)\s+([a-z0-9.-]+)$/i);
      if (hm) { if (okDomain(hm[1].toLowerCase()) && hm[1] !== 'localhost') out.domains.push(hm[1].toLowerCase()); continue; }
      parseNetwork(line, out);
    }
    out.domains = [...new Set(out.domains)];
    out.allowDomains = [...new Set(out.allowDomains)];
    out.popupDomains = [...new Set(out.popupDomains)];
    return out;
  }

  /* يحذف قواعد المسارات الزائدة إذا كان الدومين كله محجوبًا أصلًا */
  function coveredByDomains(rule, domainSet) {
    const m = rule.urlFilter.match(/^\|\|([a-z0-9.-]+)[\^/]/i);
    if (!m || rule.resourceTypes || rule.initiatorDomains) return false;
    let d = m[1].toLowerCase();
    while (d.includes('.')) { if (domainSet.has(d)) return true; d = d.slice(d.indexOf('.') + 1); }
    return false;
  }

  /* يبني القواعد الديناميكية من القوائم المفعّلة.
     الأولويات: حجب عادي 1 / تحويل لبدائل 2 / استثناءات القوائم 3 / important 4
     (قواعد Sarab الأساسية: البدائل الوهمية 5، التخفي 50، المكافحة 60، القائمة البيضاء 100) */
  function buildRules(compiledIn, opts) {
    const startId = opts.startId || 10000;
    const maxRules = opts.maxRules || 25000;
    const CHUNK = 8000;
    // قوائم التصيّد/البرمجيات الخبيثة: تحجب التنقّل نفسه (main_frame) وتعرض صفحة تحذير
    const phish = compiledIn.filter(c => c.cat === 'phishing');
    const compiled = compiledIn.filter(c => c.cat !== 'phishing');
    const phishRules = [];
    const allowDomains = new Set(compiled.flatMap(c => c.allowDomains));
    const domainSet = new Set();
    for (const c of compiled) for (const d of c.domains) if (!allowDomains.has(d)) domainSet.add(d);
    const domains = [...domainSet].sort();
    const rules = [];
    let id = startId;
    const NON_REDIRECT = ['xmlhttprequest', 'ping', 'media', 'websocket', 'other', 'stylesheet', 'font', 'object'];
    const testSites = opts.testSites || [];
    for (let i = 0; i < domains.length; i += CHUNK) {
      const part = domains.slice(i, i + CHUNK);
      // على مواقع اختبار الحاجبات: حجب حقيقي بدل البدائل الوهمية، حتى تقيس النتيجة الفعلية
      if (testSites.length) rules.push({ id: id++, priority: 3, action: { type: 'block' }, condition: { requestDomains: part, initiatorDomains: testSites, resourceTypes: ['script', 'image', 'sub_frame'] } });
      rules.push({ id: id++, priority: 2, action: { type: 'redirect', redirect: { extensionPath: '/stubs/noop.js' } }, condition: { requestDomains: part, resourceTypes: ['script'] } });
      rules.push({ id: id++, priority: 2, action: { type: 'redirect', redirect: { extensionPath: '/stubs/1x1.gif' } }, condition: { requestDomains: part, resourceTypes: ['image'] } });
      rules.push({ id: id++, priority: 2, action: { type: 'redirect', redirect: { extensionPath: '/stubs/blank.html' } }, condition: { requestDomains: part, resourceTypes: ['sub_frame'] } });
      rules.push({ id: id++, priority: 1, action: { type: 'block' }, condition: { requestDomains: part, resourceTypes: NON_REDIRECT } });
    }
    const pDomains = [...new Set(phish.flatMap(c => c.domains))].sort();
    for (let i = 0; i < pDomains.length; i += CHUNK) {
      const part = pDomains.slice(i, i + CHUNK);
      rules.push({ id: id++, priority: 150, action: { type: 'redirect', redirect: { extensionPath: '/blocked/index.html' } }, condition: { requestDomains: part, resourceTypes: ['main_frame'] } });
      rules.push({ id: id++, priority: 150, action: { type: 'block' }, condition: { requestDomains: part, resourceTypes: ['sub_frame', 'script', 'xmlhttprequest', 'image', 'media', 'object', 'other'] } });
    }
    for (const c of phish) for (const r of c.urlRules) {
      if (r.initiatorDomains || r.resourceTypes || !r.urlFilter.startsWith('||')) continue;   // روابط مرتبطة بدومين فقط
      phishRules.push({ id: 0, priority: 150, action: { type: 'block' }, condition: { urlFilter: r.urlFilter, resourceTypes: ['main_frame', 'sub_frame', 'script'] } });
    }
    const ad = [...allowDomains];
    for (let i = 0; i < ad.length; i += CHUNK) {
      rules.push({ id: id++, priority: 3, action: { type: 'allow' }, condition: { requestDomains: ad.slice(i, i + CHUNK) } });
    }
    const toRule = (r, allow) => {
      const cond = { urlFilter: r.urlFilter };
      for (const k of ['resourceTypes', 'excludedResourceTypes', 'domainType', 'initiatorDomains', 'excludedInitiatorDomains', 'isUrlFilterCaseSensitive']) if (r[k] !== undefined) cond[k] = r[k];
      return { id: 0, priority: allow ? 3 : (r.important ? 4 : 1), action: { type: allow ? 'allow' : 'block' }, condition: cond };
    };
    const seen = new Set();
    const push = (r, allow) => {
      const key = (allow ? '@' : '') + JSON.stringify(r);
      if (seen.has(key)) return;
      seen.add(key);
      if (rules.length >= maxRules) return;
      const rr = toRule(r, allow); rr.id = id++; rules.push(rr);
    };
    // الاستثناءات أولًا (تمنع كسر المواقع)، ثم روابط التصيّد، ثم قواعد الحجب
    for (const c of compiled) for (const r of c.allowRules) push(r, true);
    for (const r of phishRules) { if (rules.length >= maxRules - 8000) break; r.id = id++; rules.push(r); }
    for (const c of compiled) for (const r of c.urlRules) if (!coveredByDomains(r, domainSet)) push(r, false);
    return { rules, domainCount: domains.length, phishCount: pDomains.length, truncated: rules.length >= maxRules };
  }

  const api = { parseList, buildRules };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SarabFilters = api;
})(typeof self !== 'undefined' ? self : globalThis);
