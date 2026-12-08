/* Sarab: بديل لمكتبات كشف الحاجب (FuckAdBlock / BlockAdBlock / SniffAdBlock) — تبلّغ دائمًا "لا يوجد حاجب" */
(function () {
  'use strict';
  const report = (d) => { try { document.dispatchEvent(new CustomEvent('__gb_ev_7f3a91', { detail: JSON.stringify({ type: 'detector_lib', detail: d }) })); } catch (e) {} };
  report('مكتبة كشف خارجية (FuckAdBlock/BlockAdBlock) حُمّلت واستُبدلت');
  function Fab() { this._ok = []; }
  const p = Fab.prototype;
  p.setOption = function () { return this; };
  p.options = { set() { return this; }, get() {} };
  p.onDetected = function () { return this; };
  p.onNotDetected = function (fn) { if (typeof fn === 'function') { this._ok.push(fn); setTimeout(fn, 1); } return this; };
  p.on = function (detected, fn) { return detected ? this : this.onNotDetected(fn); };
  p.check = function () { for (const fn of this._ok) setTimeout(fn, 1); return true; };
  p.emitEvent = function () { return this.check(), this; };
  p.clearEvent = function () { this._ok = []; return this; };
  const inst = new Fab();
  for (const n of ['fuckAdBlock', 'blockAdBlock', 'sniffAdBlock']) window[n] = inst;
  for (const n of ['FuckAdBlock', 'BlockAdBlock', 'SniffAdBlock']) window[n] = Fab;
})();
