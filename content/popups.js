/* Sarab — منع النوافذ المنبثقة الدعائية (عالم الصفحة).
   أي window.open بدون نقرة حقيقية من المستخدم = نافذة دعائية → تُمنع بصمت.
   النوافذ المفتوحة بنقرة لكن نحو دومين إعلاني تُغلق من الخلفية. */
(function () {
  'use strict';
  if (window.__sarabPop) return;
  Object.defineProperty(window, '__sarabPop', { value: true, enumerable: false });
  const EVT = '__gb_ev_7f3a91';
  const report = () => {
    try { document.dispatchEvent(new CustomEvent(EVT, { detail: JSON.stringify({ type: 'popup_blocked', detail: '' }) })); } catch (e) {}
  };
  const orig = window.open;
  if (typeof orig !== 'function') return;
  window.open = new Proxy(orig, {
    apply(target, thisArg, args) {
      const ua = navigator.userActivation;
      if (ua && !ua.isActive) { report(); return null; }
      return Reflect.apply(target, thisArg, args);
    }
  });
})();
