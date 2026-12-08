/* Sarab: بديل وهمي لـ analytics.js — ينفّذ callbacks حتى لا تتعطل الأزرار والروابط */
(function () {
  'use strict';
  const noop = function () {};
  function Tracker() {}
  Tracker.prototype.get = noop; Tracker.prototype.set = noop; Tracker.prototype.send = noop;
  const name = window.GoogleAnalyticsObject || 'ga';
  const old = window[name];
  const ga = function () {
    const args = Array.from(arguments);
    const last = args[args.length - 1];
    if (typeof last === 'function') { try { last(new Tracker()); } catch (e) {} return; }
    const withCb = args.find(a => a && typeof a === 'object' && typeof a.hitCallback === 'function');
    if (withCb) { try { withCb.hitCallback(); } catch (e) {} }
  };
  ga.create = function () { return new Tracker(); };
  ga.getByName = function () { return new Tracker(); };
  ga.getAll = function () { return [new Tracker()]; };
  ga.remove = noop; ga.loaded = true;
  window[name] = ga;
  if (old && Array.isArray(old.q)) for (const a of old.q) { try { ga.apply(null, a); } catch (e) {} }
  const dl = window.dataLayer;
  if (dl && dl.hide && typeof dl.hide.end === 'function') { try { dl.hide.end(); } catch (e) {} dl.hide.end = noop; }
})();
