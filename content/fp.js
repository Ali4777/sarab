/* Sarab — الحماية من بصمة المتصفح (عالم الصفحة).
   نضيف "ضجيجًا" خفيفًا ثابتًا لكل موقع ولكل يوم على قراءات Canvas وWebGL والصوت،
   ونوحّد بعض قيم الجهاز. النتيجة: كل موقع يرى بصمة مختلفة، فلا يمكن ربط زياراتك بين المواقع.
   الضجيج لا يُرى بالعين ولا يؤثر على عرض الصفحة. */
(function () {
  'use strict';
  if (window.__sarabFp) return;
  Object.defineProperty(window, '__sarabFp', { value: true, enumerable: false });

  const key = location.hostname.replace(/^www\./, '') + '|' + new Date().toDateString();
  let seed = 2166136261;
  for (let i = 0; i < key.length; i++) { seed ^= key.charCodeAt(i); seed = Math.imul(seed, 16777619) >>> 0; }
  const rnd = (i) => {
    let x = (seed ^ Math.imul(i + 1, 2654435761)) >>> 0;
    x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; x = Math.imul(x, 3266489917) >>> 0; x ^= x >>> 16;
    return x >>> 0;
  };
  const hook = (obj, k, handler) => {
    if (!obj) return;
    const o = obj[k];
    if (typeof o !== 'function') return;
    try { obj[k] = new Proxy(o, handler); } catch (e) {}
  };
  const hookGetter = (proto, prop, fn) => {
    const d = proto && Object.getOwnPropertyDescriptor(proto, prop);
    if (!d || !d.get) return;
    Object.defineProperty(proto, prop, { configurable: true, enumerable: d.enumerable, get: new Proxy(d.get, { apply: (t, th, a) => fn(Reflect.apply(t, th, a)) }) });
  };

  const LIMIT = 400 * 400;   // لوحات البصمة صغيرة؛ لا نلمس لوحات الألعاب والتحرير الكبيرة
  const noisify = (data, w) => {
    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      const r = rnd(p);
      if ((r & 31) === 0 && data[i + 3] !== 0) { const c = (r >>> 5) % 3; data[i + c] = data[i + c] ^ 1; }
    }
  };

  /* Canvas 2D */
  const C2D = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  const origGet = C2D && C2D.getImageData;
  hook(C2D, 'getImageData', {
    apply(t, ctx, a) {
      const img = Reflect.apply(t, ctx, a);
      try { if (img.width * img.height <= LIMIT) noisify(img.data, img.width); } catch (e) {}
      return img;
    }
  });
  const noisyCopy = (canvas) => {
    const w = canvas.width, h = canvas.height;
    if (!w || !h || w * h > LIMIT) return null;
    const tmp = document.createElement('canvas');
    tmp.width = w; tmp.height = h;
    const tc = tmp.getContext('2d');
    if (!tc || !origGet) return null;
    tc.drawImage(canvas, 0, 0);
    const img = origGet.call(tc, 0, 0, w, h);
    noisify(img.data, w);
    tc.putImageData(img, 0, 0);
    return tmp;
  };
  const CP = window.HTMLCanvasElement && HTMLCanvasElement.prototype;
  for (const m of ['toDataURL', 'toBlob']) {
    hook(CP, m, {
      apply(t, canvas, a) {
        let target = canvas;
        try { target = noisyCopy(canvas) || canvas; } catch (e) {}
        return Reflect.apply(t, target, a);
      }
    });
  }

  /* WebGL */
  const GL_VENDOR = 'Google Inc. (Intel)';
  const GL_RENDERER = 'ANGLE (Intel, Intel(R) UHD Graphics 630 Direct3D11 vs_5_0 ps_5_0, D3D11)';
  for (const G of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!G) continue;
    hook(G.prototype, 'getParameter', {
      apply(t, ctx, a) {
        if (a[0] === 37445) return GL_VENDOR;
        if (a[0] === 37446) return GL_RENDERER;
        return Reflect.apply(t, ctx, a);
      }
    });
    hook(G.prototype, 'readPixels', {
      apply(t, ctx, a) {
        const r = Reflect.apply(t, ctx, a);
        const px = a[6];
        try { if (px && px.length && px.length <= LIMIT * 4 && px instanceof Uint8Array) noisify(px); } catch (e) {}
        return r;
      }
    });
  }

  /* الصوت (AudioContext fingerprint) */
  const touched = new WeakMap();
  if (window.AudioBuffer) {
    hook(AudioBuffer.prototype, 'getChannelData', {
      apply(t, buf, a) {
        const data = Reflect.apply(t, buf, a);
        try {
          let set = touched.get(buf);
          if (!set) { set = new Set(); touched.set(buf, set); }
          if (!set.has(a[0])) {
            set.add(a[0]);
            for (let i = 0; i < data.length; i += 97) if (rnd(i) & 1) data[i] += 1e-7;
          }
        } catch (e) {}
        return data;
      }
    });
  }
  if (window.AnalyserNode) {
    hook(AnalyserNode.prototype, 'getFloatFrequencyData', {
      apply(t, node, a) {
        const r = Reflect.apply(t, node, a);
        try { const arr = a[0]; for (let i = 0; i < arr.length; i += 7) arr[i] += ((rnd(i) & 7) - 3.5) * 1e-4; } catch (e) {}
        return r;
      }
    });
  }

  /* قيم الجهاز: نوحّدها لقيم شائعة جدًا */
  const NP = window.Navigator && Navigator.prototype;
  hookGetter(NP, 'hardwareConcurrency', (v) => (v > 8 ? 8 : v));
  hookGetter(NP, 'deviceMemory', (v) => (v > 8 ? 8 : v));
})();
