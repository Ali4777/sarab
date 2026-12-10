const $ = (id) => document.getElementById(id);
let tab, host, lang = 'en', st = null, focusOn = false;
const T = (k, ...a) => gbT(lang, k, ...a);
const N = (n) => gbFmtNum(lang, n);
const dash = (hash) => chrome.tabs.create({ url: chrome.runtime.getURL('dashboard/index.html' + (hash || '')) });

(async () => {
  lang = await gbGetLang();
  gbApply(lang);
  $('openDash').onclick = () => dash('');
  $('openLog').onclick = () => dash('#log');
  const forced = ('update_url' in chrome.runtime.getManifest()) ? null : new URLSearchParams(location.search).get('tabId');   // للاختبار فقط (نسخة المطوّر)
  [tab] = forced ? [await chrome.tabs.get(Number(forced))] : await chrome.tabs.query({ active: true, currentWindow: true });
  let url;
  try { url = new URL(tab.url); } catch (e) {}
  if (!url || !/^https?:$/.test(url.protocol)) {
    $('site').textContent = T('unsupported');
    for (const id of ['toggle', 'pick', 'clear', 'report', 'focus', 'focusRemember']) $(id).disabled = true;
    renderFocus();
    st = await chrome.runtime.sendMessage({ type: 'getSiteState', host: '', tabId: -1 });
    renderToday();
    return;
  }
  host = url.hostname.replace(/^www\./, '');
  $('site').textContent = host;
  $('count').textContent = await blockedCount(tab.id);
  await refresh();
  try { focusOn = !!(await chrome.tabs.sendMessage(tab.id, { type: 'focusState' })).on; } catch (e) {}
  renderFocus();
})();

async function refresh() {
  st = await chrome.runtime.sendMessage({ type: 'getSiteState', host, tabId: tab.id });
  render();
}

function render() {
  if (!st) return;
  $('toggle').checked = st.enabled;
  $('stateLabel').textContent = st.scheduled ? T('protSched') : T(st.enabled ? 'protOn' : 'protOff');
  $('custom').textContent = st.customCount;
  $('caught').textContent = N(st.caught);
  $('attempts').textContent = N(st.attempts);
  $('level').textContent = st.level;
  $('focusRemember').checked = st.focus;
  const t = st.tab || { trackers: 0, hosts: {} };
  $('trk').textContent = N(t.trackers);
  const trackers = Object.entries(t.hosts || {}).filter(([k]) => k.startsWith('t:')).map(([k, v]) => [k.slice(2), v]).sort((a, b) => b[1] - a[1]);
  $('trkList').innerHTML = trackers.length
    ? trackers.map(([h, n]) => `<li><span>${h.replace(/[<>&]/g, '')}</span><b>${n}</b></li>`).join('')
    : `<li>${T('noTrackers')}</li>`;
  renderToday();
  if (st.update) {
    $('update').style.display = 'flex';
    $('updText').textContent = T('updateBanner', st.update.latest);
    $('updLink').onclick = (e) => { e.preventDefault(); chrome.tabs.create({ url: st.update.zip || st.update.url }); };
  }
}
function renderToday() {
  const d = (st && st.today) || { ads: 0, trackers: 0, popups: 0 };
  $('today').textContent = T('todayLine', N(d.ads), N(d.trackers), N(d.popups));
}
function renderFocus() { $('focus').textContent = T(focusOn ? 'focusOff' : 'focusOn'); }

$('toggle').addEventListener('change', async () => {
  await chrome.runtime.sendMessage({ type: 'toggleSite', host });
  $('note').textContent = T('reloading');
  chrome.tabs.reload(tab.id);
  setTimeout(() => window.close(), 600);
});
$('focus').addEventListener('click', async () => {
  try { focusOn = !!(await chrome.tabs.sendMessage(tab.id, { type: 'toggleFocus' })).on; renderFocus(); }
  catch (e) { $('note').textContent = T('reloadRetry'); }
});
$('focusRemember').addEventListener('change', async () => {
  await chrome.runtime.sendMessage({ type: 'toggleFocusSite', host });
  if ($('focusRemember').checked && !focusOn) $('focus').click();
});
const picker = (mode) => async () => {
  try { await chrome.tabs.sendMessage(tab.id, { type: 'startPicker', mode }); window.close(); }
  catch (e) { $('note').textContent = T('reloadRetry'); }
};
$('pick').addEventListener('click', picker());
$('report').addEventListener('click', picker('report'));
$('clear').addEventListener('click', async () => {
  await chrome.runtime.sendMessage({ type: 'clearCustom', host });
  chrome.tabs.reload(tab.id);
  window.close();
});
$('lang').addEventListener('change', async () => {
  lang = $('lang').value;
  await chrome.runtime.sendMessage({ type: 'saveSettings', settings: { lang } });
  gbApply(lang); render(); renderFocus();
});

/* عدد ما حُجب في هذا التبويب من محرك الحجب مباشرة */
async function blockedCount(tabId) {
  try {
    const { rulesMatchedInfo = [] } = await chrome.declarativeNetRequest.getMatchedRules({ tabId });
    return N(rulesMatchedInfo.filter(m => m.rule.rulesetId !== '_dynamic' || m.rule.ruleId === 1002 || m.rule.ruleId >= 10000).length);
  } catch (e) {
    try { const b = await chrome.action.getBadgeText({ tabId }); return /^\d+$/.test(b) ? b : '—'; } catch (e2) { return '—'; }
  }
}
