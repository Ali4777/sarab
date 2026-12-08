/* Sarab: بديل وهمي لـ adsbygoogle.js */
(function () {
  'use strict';
  const mark = () => {
    for (const el of document.querySelectorAll('ins.adsbygoogle:not([data-adsbygoogle-status])')) {
      el.setAttribute('data-adsbygoogle-status', 'done');
      el.setAttribute('data-ad-status', 'unfilled');
    }
  };
  const queue = window.adsbygoogle;
  const fake = {
    loaded: true,
    push() { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark, { once: true }); else mark(); return 1; }
  };
  if (Array.isArray(queue)) for (const item of queue) fake.push(item);
  window.adsbygoogle = fake;
})();
