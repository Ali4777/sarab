/* Sarab — حجب إعلانات تويتش (عالم الصفحة، twitch.tv فقط).
   تويتش يدمج الإعلانات داخل بث الفيديو نفسه (HLS)، لذلك لا يكفي حجب الدومينات.
   الحل: نحقن كودًا داخل "عامل الفيديو" (Web Worker) الذي يحمّل قوائم البث:
   1) إذا ظهر إعلان في قائمة البث، نطلب نسخة احتياطية من نفس البث بنوع مشغّل آخر (embed/popout…)
      غالبًا تكون بلا إعلان، ونمرّرها للمشغّل بدل القائمة الأصلية.
   2) إذا لم نجد نسخة نظيفة، نحذف مقاطع الإعلان من القائمة (قد يتوقف البث لحظات بدل الإعلان). */
(function () {
  'use strict';
  const onTwitch = /(^|\.)twitch\.tv$/.test(location.hostname) || window.__sarabTwForce === true;
  if (!onTwitch || window.__sarabTw) return;
  Object.defineProperty(window, '__sarabTw', { value: true, enumerable: false });

  /* ================= الكود الذي يعمل داخل عامل الفيديو ================= */
  function sarabTwitchWorkerHook() {
    const realFetch = self.fetch;
    const GQL = 'https://gql.twitch.tv/gql';
    const CLIENT_ID = 'kimne78kx3ncx6brgo4mv6wki5h1ko';
    const PLAYER_TYPES = ['embed', 'popout', 'autoplay', 'picture-by-picture', 'site'];
    let extraHeaders = {};
    let channel = null;
    const variants = new Map();   // رابط قائمة الجودة (بدون query) → {res, fr, bw}
    const tokens = new Map();     // نوع المشغّل → توكن مؤقت
    let backup = null;            // آخر نسخة احتياطية نظيفة
    self.__sarabTwStats = { adPlaylists: 0, backupUsed: 0, stripped: 0 };

    self.addEventListener('message', (e) => {
      const d = e.data;
      if (d && d.__sarabTw === 'headers') extraHeaders = d.headers || {};
    });

    const AD_RE = /stitched-ad|X-TV-TWITCH-AD|twitch-stitched|CLASS="twitch-ad/i;
    const hasAds = (t) => {
      if (AD_RE.test(t)) return true;
      // مقطع بعنوان غير "live" داخل بث مباشر = إعلان مدموج
      return t.includes(',live') && /#EXTINF:[\d.]+,(?!live)[^\r\n]*\r?\n[^#]/.test(t);
    };
    const strip = (text) => {
      const out = [];
      let pending = [];
      for (const line of text.split(/\r?\n/)) {
        if (!line) continue;
        if (line.startsWith('#EXT-X-TWITCH-PREFETCH')) continue;
        if (line.startsWith('#EXT-X-DATERANGE') && /stitched|twitch-ad|X-TV-TWITCH-AD/i.test(line)) continue;
        if (line.startsWith('#EXTINF') || line.startsWith('#EXT-X-PROGRAM-DATE-TIME') || line.startsWith('#EXT-X-DISCONTINUITY')) { pending.push(line); continue; }
        if (!line.startsWith('#')) {
          const inf = pending.find(l => l.startsWith('#EXTINF'));
          if (!inf || inf.includes(',live')) out.push(...pending, line);
          pending = [];
          continue;
        }
        out.push(line);
      }
      return out.join('\n') + '\n';
    };
    const parseMaster = (text, base) => {
      const list = [];
      const lines = text.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        if (!lines[i].startsWith('#EXT-X-STREAM-INF')) continue;
        const res = (lines[i].match(/RESOLUTION=(\d+x\d+)/) || [])[1] || '';
        const fr = (lines[i].match(/FRAME-RATE=([\d.]+)/) || [])[1] || '';
        const bw = Number((lines[i].match(/BANDWIDTH=(\d+)/) || [])[1] || 0);
        const u = (lines[i + 1] || '').trim();
        if (u && !u.startsWith('#')) { try { list.push({ res, fr, bw, url: new URL(u, base).href }); } catch (e) {} }
      }
      return list;
    };
    const height = (r) => Number(String(r || '').split('x')[1] || 0);
    const pickVariant = (list, want) => {
      if (!list.length) return null;
      if (want && want.res) {
        const exact = list.find(v => v.res === want.res && v.fr === want.fr) || list.find(v => v.res === want.res);
        if (exact) return exact;
        return list.slice().sort((a, b) => Math.abs(height(a.res) - height(want.res)) - Math.abs(height(b.res) - height(want.res)))[0];
      }
      return list.slice().sort((a, b) => b.bw - a.bw)[0];
    };

    async function getToken(type) {
      const c = tokens.get(type);
      if (c && Date.now() - c.t < 4 * 60 * 1000) return c;
      const body = {
        operationName: 'PlaybackAccessToken_Template',
        query: 'query PlaybackAccessToken_Template($login: String!, $isLive: Boolean!, $vodID: ID!, $isVod: Boolean!, $playerType: String!) {  streamPlaybackAccessToken(channelName: $login, params: {platform: "web", playerBackend: "mediaplayer", playerType: $playerType}) @include(if: $isLive) {    value    signature   authorization { isForbidden forbiddenReasonCode }   __typename  }  videoPlaybackAccessToken(id: $vodID, params: {platform: "web", playerBackend: "mediaplayer", playerType: $playerType}) @include(if: $isVod) {    value    signature   __typename  }}',
        variables: { isLive: true, login: channel, isVod: false, vodID: '', playerType: type }
      };
      const headers = Object.assign({ 'Client-ID': CLIENT_ID, 'Content-Type': 'text/plain;charset=UTF-8' }, extraHeaders);
      const r = await realFetch(GQL, { method: 'POST', headers, body: JSON.stringify(body) });
      const j = await r.json();
      const tok = j && j.data && j.data.streamPlaybackAccessToken;
      if (!tok || !tok.value || !tok.signature) return null;
      const out = { t: Date.now(), value: tok.value, signature: tok.signature };
      tokens.set(type, out);
      return out;
    }

    async function backupPlaylist(want) {
      // نعيد استخدام آخر نسخة نظيفة طالما بقيت نظيفة (بدون طلب توكن جديد كل ثانيتين)
      if (backup && (!want || backup.res === want.res)) {
        try { const t = await (await realFetch(backup.url)).text(); if (!hasAds(t)) return t; } catch (e) {}
        backup = null;
      }
      for (const type of PLAYER_TYPES) {
        try {
          const tok = await getToken(type);
          if (!tok) continue;
          const u = 'https://usher.ttvnw.net/api/channel/hls/' + encodeURIComponent(channel) + '.m3u8?allow_source=true&fast_bread=true' +
            '&p=' + Math.floor(Math.random() * 1e7) + '&player_backend=mediaplayer&playlist_include_framerate=true&reassignments_supported=true' +
            '&supported_codecs=avc1&sig=' + tok.signature + '&token=' + encodeURIComponent(tok.value);
          const m = await realFetch(u);
          if (!m.ok) continue;
          const v = pickVariant(parseMaster(await m.text(), u), want);
          if (!v) continue;
          const t = await (await realFetch(v.url)).text();
          if (!hasAds(t)) { backup = { type, url: v.url, res: want && want.res }; return t; }
        } catch (e) {}
      }
      return null;
    }

    self.fetch = async function (input, init) {
      const url = typeof input === 'string' ? input : (input && input.url) || String(input || '');
      // قائمة البث الرئيسية: نحفظ اسم القناة وروابط الجودات
      if (/usher\.ttvnw\.net\/api\/(v2\/)?channel\/hls\//.test(url)) {
        const m = url.match(/\/channel\/hls\/([^/.?]+)\.m3u8/);
        if (m) channel = decodeURIComponent(m[1]).toLowerCase();
        const res = await realFetch.apply(this, arguments);
        try { for (const v of parseMaster(await res.clone().text(), url)) variants.set(v.url.split('?')[0], v); } catch (e) {}
        return res;
      }
      // قائمة مقاطع جودة معيّنة: هنا تظهر الإعلانات
      if (channel && /\.m3u8(\?|$)/.test(url) && /ttvnw\.net|live-video\.net/.test(url)) {
        const res = await realFetch.apply(this, arguments);
        const text = await res.text();
        const make = (t) => new Response(t, { status: res.status, statusText: res.statusText, headers: res.headers });
        if (!hasAds(text)) return make(text);
        self.__sarabTwStats.adPlaylists++;
        const alt = await backupPlaylist(variants.get(url.split('?')[0]));
        if (alt) { self.__sarabTwStats.backupUsed++; return make(alt); }
        self.__sarabTwStats.stripped++;
        return make(strip(text));
      }
      return realFetch.apply(this, arguments);
    };
    self.__sarabTwTest = { hasAds, strip, parseMaster, pickVariant };
  }

  /* ================= عالم الصفحة: حقن الكود في عامل الفيديو ================= */
  const workerPrelude = '(' + sarabTwitchWorkerHook.toString() + ')();\n';
  const workers = new Set();
  let headers = {};
  const readSync = (u) => {
    try { const x = new XMLHttpRequest(); x.open('GET', u, false); x.send(); return (x.status === 200 || x.status === 0) ? x.responseText : null; }
    catch (e) { return null; }
  };
  const OrigWorker = window.Worker;
  if (typeof OrigWorker === 'function') {
    window.Worker = new Proxy(OrigWorker, {
      construct(target, args, newTarget) {
        let code = null;
        try {
          const src = args[0];
          const s = String(src instanceof URL ? src.href : src);
          if (s.startsWith('blob:')) {
            const txt = readSync(s);          // نقرأه فورًا قبل أن يلغيه تويتش
            if (txt && /amazon-ivs|wasmworker|twitch/i.test(txt)) code = txt;
          } else if (/amazon-ivs|wasmworker/i.test(s)) {
            code = 'importScripts(' + JSON.stringify(new URL(s, location.href).href) + ');';
          }
          if (code) args = [URL.createObjectURL(new Blob([workerPrelude + code], { type: 'text/javascript' })), args[1]];
        } catch (e) { code = null; }
        const w = Reflect.construct(target, args, newTarget);
        if (code) { workers.add(w); try { w.postMessage({ __sarabTw: 'headers', headers }); } catch (e) {} }
        return w;
      }
    });
  }

  // نلتقط ترويسات تويتش (Client-Integrity…) من طلبات الصفحة ونمرّرها للعامل حتى تنجح طلبات النسخة الاحتياطية
  const pageFetch = window.fetch;
  window.fetch = new Proxy(pageFetch, {
    apply(t, th, a) {
      try {
        const url = typeof a[0] === 'string' ? a[0] : (a[0] && a[0].url) || '';
        const h = url.includes('gql.twitch.tv') && a[1] && a[1].headers;
        if (h) {
          const get = (k) => (h instanceof Headers ? h.get(k) : (h[k] ?? h[k.toLowerCase()]));
          const next = {};
          for (const k of ['Client-Integrity', 'X-Device-Id', 'Device-ID', 'Authorization', 'Client-Version', 'Client-Session-Id']) { const v = get(k); if (v) next[k] = v; }
          if (Object.keys(next).length && JSON.stringify(Object.assign({}, headers, next)) !== JSON.stringify(headers)) {
            headers = Object.assign({}, headers, next);
            for (const w of workers) { try { w.postMessage({ __sarabTw: 'headers', headers }); } catch (e) {} }
          }
        }
      } catch (e) {}
      return Reflect.apply(t, th, a);
    }
  });
})();
