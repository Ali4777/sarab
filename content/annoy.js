/* Sarab — منع طلبات "اسمح بالإشعارات" المزعجة (عالم الصفحة).
   إذا لم تمنح الموقع إذن الإشعارات من قبل، نخبره أن الإذن مرفوض:
   فلا تظهر نافذة المتصفح، ولا نافذة الموقع التمهيدية "هل تريد تلقي إشعاراتنا؟".
   المواقع التي منحتها الإذن سابقًا تبقى تعمل كما هي. */
(function () {
  'use strict';
  if (window.__sarabAnnoy) return;
  Object.defineProperty(window, '__sarabAnnoy', { value: true, enumerable: false });
  const N = window.Notification;
  if (!N) return;
  let real;
  try { real = N.permission; } catch (e) { return; }
  if (real === 'granted') return;
  const EVT = '__gb_ev_7f3a91';
  let reported = false;
  const report = () => {
    if (reported) return; reported = true;
    try { document.dispatchEvent(new CustomEvent(EVT, { detail: JSON.stringify({ type: 'annoy_blocked', detail: 'notifications' }) })); } catch (e) {}
  };
  try {
    const d = Object.getOwnPropertyDescriptor(N, 'permission');
    if (d && d.get) Object.defineProperty(N, 'permission', { configurable: true, enumerable: d.enumerable, get: new Proxy(d.get, { apply: () => 'denied' }) });
  } catch (e) {}
  try {
    N.requestPermission = new Proxy(N.requestPermission, {
      apply(t, th, a) { report(); if (typeof a[0] === 'function') { try { a[0]('denied'); } catch (e) {} } return Promise.resolve('denied'); }
    });
  } catch (e) {}
  if (window.Permissions && Permissions.prototype.query) {
    Permissions.prototype.query = new Proxy(Permissions.prototype.query, {
      apply(t, th, a) {
        const name = a[0] && a[0].name;
        if (name === 'notifications' || name === 'push') {
          return Reflect.apply(t, th, a).then((status) => {
            try { Object.defineProperty(status, 'state', { configurable: true, get: () => 'denied' }); } catch (e) {}
            return status;
          });
        }
        return Reflect.apply(t, th, a);
      }
    });
  }
  if (window.PushManager && PushManager.prototype.subscribe) {
    PushManager.prototype.subscribe = new Proxy(PushManager.prototype.subscribe, {
      apply() { report(); return Promise.reject(new DOMException('Registration failed - permission denied', 'NotAllowedError')); }
    });
  }
})();
