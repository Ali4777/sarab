(async () => {
  const lang = await gbGetLang();
  gbApply(lang);
  const T = (k, ...a) => gbT(lang, k, ...a);
  document.title = '⚠️ ' + T('bTitle');
  const info = await chrome.runtime.sendMessage({ type: 'getBlocked' });
  const url = info && info.url;
  let host = '';
  try { host = new URL(url).hostname; } catch (e) {}
  document.getElementById('site').textContent = url || T('bUnknown');

  document.getElementById('back').onclick = async () => {
    // نرجع للصفحة السابقة إن وُجدت، وإلا تبويب جديد فارغ
    if (history.length > 1) { history.back(); return; }
    const tab = await chrome.tabs.getCurrent();
    chrome.tabs.update(tab.id, { url: 'chrome://newtab/' });
  };
  const p = document.getElementById('proceed');
  if (!url) p.hidden = true;
  p.onclick = async () => {
    if (!confirm(T('bConfirm', host))) return;
    await chrome.runtime.sendMessage({ type: 'proceedBlocked', url });
    const tab = await chrome.tabs.getCurrent();
    chrome.tabs.update(tab.id, { url });
  };
})();
