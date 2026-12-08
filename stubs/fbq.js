/* Sarab: بديل Facebook Pixel — يحافظ على fbq() حتى لا تتعطل المواقع */
(function () {
  'use strict';
  const q = window.fbq && window.fbq.queue ? window.fbq.queue.slice() : [];
  const fbq = function () { const a = Array.from(arguments); const cb = a.find(x => x && typeof x.eventCallback === 'function'); if (cb) setTimeout(cb.eventCallback, 1); };
  fbq.callMethod = fbq; fbq.queue = []; fbq.push = fbq; fbq.loaded = true; fbq.version = '2.0';
  window.fbq = fbq; if (!window._fbq) window._fbq = fbq;
  for (const a of q) { try { fbq.apply(null, a); } catch (e) {} }
})();
