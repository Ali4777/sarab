/* Sarab: بديل وهمي لمكتبة Google Publisher Tag — يجعل الموقع يظن أن الإعلانات تعمل */
(function () {
  'use strict';
  const noop = function () {};
  const noopThis = function () { return this; };
  const noopNull = function () { return null; };
  const noopArr = function () { return []; };
  const noopStr = function () { return ''; };
  const listeners = [];

  function Slot(path, domId) { this._path = path || ''; this._id = domId || ''; }
  const s = Slot.prototype;
  for (const k of ['addService', 'clearCategoryExclusions', 'clearTargeting', 'defineSizeMapping', 'set',
    'setCategoryExclusion', 'setClickUrl', 'setCollapseEmptyDiv', 'setConfig', 'setForceSafeFrame',
    'setSafeFrameConfig', 'setTargeting', 'updateTargetingFromMap']) s[k] = noopThis;
  s.get = noopNull; s.getResponseInformation = noopNull;
  s.getAttributeKeys = noopArr; s.getCategoryExclusions = noopArr; s.getTargeting = noopArr; s.getTargetingKeys = noopArr;
  s.getAdUnitPath = function () { return this._path; };
  s.getSlotElementId = function () { return this._id; };
  s.getDomId = function () { return this._id; };
  s.getSlotId = function () { return this; };
  s.getSizes = noopArr;

  const slots = [];
  const fireEmpty = (slot) => {
    setTimeout(() => {
      for (const l of listeners) {
        if (l.type !== 'slotRenderEnded' && l.type !== 'slotOnload') continue;
        try { l.fn({ slot, isEmpty: true, size: null, serviceName: 'publisher_ads' }); } catch (e) {}
      }
    }, 1);
  };

  const pubads = {
    addEventListener(type, fn) { listeners.push({ type, fn }); return this; },
    removeEventListener() { return true; },
    getSlots() { return slots.slice(); },
    refresh(list) { (list || slots).forEach(fireEmpty); },
    display: noop, get: noopNull, getAttributeKeys: noopArr, getTargeting: noopArr, getTargetingKeys: noopArr,
    isInitialLoadDisabled() { return false; }, getName() { return 'publisher_ads'; }
  };
  for (const k of ['clear', 'clearCategoryExclusions', 'clearTagForChildDirectedTreatment', 'clearTargeting',
    'collapseEmptyDivs', 'disableInitialLoad', 'enableAsyncRendering', 'enableLazyLoad', 'enableSingleRequest',
    'enableSyncRendering', 'enableVideoAds', 'set', 'setCategoryExclusion', 'setCentering', 'setCookieOptions',
    'setForceSafeFrame', 'setLocation', 'setPrivacySettings', 'setPublisherProvidedId',
    'setRequestNonPersonalizedAds', 'setSafeFrameConfig', 'setTagForChildDirectedTreatment', 'setTargeting',
    'setVideoContent', 'updateCorrelator']) pubads[k] = noopThis;
  pubads.defineOutOfPagePassback = pubads.definePassback = function () {
    return { display: noop, get: noopNull, set: noopThis, setClickUrl: noopThis, setTargeting: noopThis,
      setTagForChildDirectedTreatment: noopThis, updateTargetingFromMap: noopThis };
  };

  const service = { addEventListener: noopThis, enableSyncLoading: noop, setRefreshUnfilledSlots: noop, setContent: noop };
  const sizeMapping = function () { return { addSize: noopThis, build: noopArr }; };

  const old = window.googletag || {};
  const cmd = Array.isArray(old.cmd) ? old.cmd : [];
  const gt = {
    apiReady: true, pubadsReady: true, _loaded_: true,
    cmd: { push(fn) { try { fn.call(window); } catch (e) {} return 1; } },
    pubads() { return pubads; },
    companionAds() { return service; },
    content() { return service; },
    defineSlot(path, size, id) { const sl = new Slot(path, id); slots.push(sl); return sl; },
    defineOutOfPageSlot(path, id) { const sl = new Slot(path, id); slots.push(sl); return sl; },
    destroySlots() { slots.length = 0; return true; },
    display(id) { const sl = slots.find(x => x._id === id || x === id); if (sl) fireEmpty(sl); },
    enableServices: noop, disablePublisherConsole: noop, openConsole: noop,
    getVersion() { return '2024010101'; },
    setAdIframeTitle: noop, setConfig: noop, sizeMapping,
    secureSignalProviders: { push: noop, clearAllCache: noop },
    enums: { OutOfPageFormat: {}, TrafficSource: {} }
  };
  window.googletag = gt;
  for (const fn of cmd) gt.cmd.push(fn);
})();
