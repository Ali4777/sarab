/* Sarab — لوحة التحكم */
const $ = (id) => document.getElementById(id);
let lang = 'en', D = null, showTable = false;
const T = (k, ...a) => gbT(lang, k, ...a);
const N = (n) => gbFmtNum(lang, n);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const send = (msg) => chrome.runtime.sendMessage(msg);
const SECTIONS = ['overview', 'log', 'lists', 'privacy', 'sites', 'schedule', 'backup', 'about'];

/* ---------------- التنقّل ---------------- */
function route() {
  let h = (location.hash || '#overview').slice(1);
  if (h === 'welcome') { $('welcome').hidden = false; h = 'overview'; }
  if (!SECTIONS.includes(h)) h = 'overview';
  for (const s of SECTIONS) $('s-' + s).hidden = s !== h;
  for (const a of document.querySelectorAll('#nav a')) a.classList.toggle('active', a.getAttribute('href') === '#' + h);
}
window.addEventListener('hashchange', route);

async function load() {
  lang = await gbGetLang();
  gbApply(lang);
  D = await send({ type: 'getDashboard' });
  renderAll();
}
function renderAll() {
  if (!D) return;
  renderOverview(); renderLog(); renderLists(); renderFeatures(); renderSites(); renderSchedule(); renderAbout();
}

/* ---------------- الأرقام ---------------- */
const fmtBytes = (b) => {
  if (b >= 1e9) return (b / 1e9).toFixed(2) + ' ' + T('unitGB');
  if (b >= 1e6) return (b / 1e6).toFixed(1) + ' ' + T('unitMB');
  return Math.round(b / 1e3) + ' ' + T('unitKB');
};
const fmtTime = (sec) => {
  if (sec >= 3600) return (sec / 3600).toFixed(1) + ' ' + T('unitHr');
  if (sec >= 60) return Math.round(sec / 60) + ' ' + T('unitMin');
  return Math.round(sec) + ' ' + T('unitSec');
};
const estSeconds = (d) => d.bytes / 2.5e6 + ((d.ads || 0) + (d.trackers || 0)) * 0.015 + (d.popups || 0) * 3 + (d.cookies || 0) * 2;
const dayKey = (dt) => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
const sumDays = (keys) => keys.reduce((a, k) => { const d = D.stats.days[k]; if (d) for (const f of ['ads', 'trackers', 'popups', 'cookies', 'phishing', 'cleaned', 'annoy', 'bytes']) a[f] += d[f] || 0; return a; }, { ads: 0, trackers: 0, popups: 0, cookies: 0, phishing: 0, cleaned: 0, annoy: 0, bytes: 0 });

/* ---------------- نظرة عامة (فكرة 8) ---------------- */
function renderOverview() {
  const days = Object.keys(D.stats.days || {});
  const now = new Date();
  const tk = dayKey(now), mk = tk.slice(0, 7);
  const periods = [['kToday', sumDays(days.filter(k => k === tk))], ['kMonth', sumDays(days.filter(k => k.startsWith(mk)))], ['kTotal', sumDays(days)]];
  $('periods').innerHTML = periods.map(([label, s]) => `
    <div class="period"><h4>${T(label)}</h4>
      <div class="hero">${N(s.ads + s.trackers)}<small>${T('sAds')} + ${T('sTrackers')}</small></div>
      <dl><dt>${T('sAds')}</dt><dd>${N(s.ads)}</dd><dt>${T('sTrackers')}</dt><dd>${N(s.trackers)}</dd>
      <dt>${T('sPopups')}</dt><dd>${N(s.popups)}</dd><dt>${T('sCookies')}</dt><dd>${N(s.cookies)}</dd><dt>${T('sPhishing')}</dt><dd>${N(s.phishing)}</dd><dt>${T('sCleaned')}</dt><dd>${N(s.cleaned)}</dd><dt>${T('sAnnoy')}</dt><dd>${N(s.annoy)}</dd>
      <dt>${T('sData')}</dt><dd>${fmtBytes(s.bytes)}</dd><dt>${T('sTime')}</dt><dd>${fmtTime(estSeconds(s))}</dd></dl>
    </div>`).join('');

  // آخر 14 يومًا
  const series = [];
  for (let i = 13; i >= 0; i--) { const dt = new Date(now); dt.setDate(now.getDate() - i); const k = dayKey(dt); const d = D.stats.days[k] || {}; series.push({ k, dt, ads: d.ads || 0, trk: d.trackers || 0 }); }
  renderChart(series);
  $('chartTable').innerHTML = `<table><thead><tr><th>${T('thDay')}</th><th>${T('chartAds')}</th><th>${T('chartTrackers')}</th></tr></thead><tbody>` +
    series.slice().reverse().map(s => `<tr><td>${s.dt.toLocaleDateString(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { day: '2-digit', month: 'short' })}</td><td class="num">${N(s.ads)}</td><td class="num">${N(s.trk)}</td></tr>`).join('') + '</tbody></table>';
  $('chart').hidden = showTable; $('chartTable').hidden = !showTable;
  $('chartToggle').textContent = T(showTable ? 'chartView' : 'tableView');

  const sites = Object.entries(D.stats.sites || {}).sort((a, b) => b[1].n - a[1].n).slice(0, 10);
  const maxS = sites.length ? sites[0][1].n : 1;
  $('topSites').innerHTML = sites.length ? `<table><thead><tr><th>${T('thSite')}</th><th>${T('sAds')}</th><th>${T('sTrackers')}</th></tr></thead><tbody>` +
    sites.map(([h, s]) => `<tr><td class="site"><div class="barcell"><i style="width:${Math.round(90 * s.n / maxS)}px"></i>${esc(h)}</div></td><td class="num">${N(s.ads)}</td><td class="num">${N(s.trackers)}</td></tr>`).join('') + '</tbody></table>'
    : `<div class="empty">${T('noData')}</div>`;
  const doms = Object.entries(D.stats.domains || {}).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const maxD = doms.length ? doms[0][1] : 1;
  $('topDomains').innerHTML = doms.length ? `<table><thead><tr><th>${T('thDomain')}</th><th>${T('thCount')}</th></tr></thead><tbody>` +
    doms.map(([h, n]) => `<tr><td class="site"><div class="barcell"><i style="width:${Math.round(90 * n / maxD)}px;background:var(--c-trk)"></i>${esc(h)}</div></td><td class="num">${N(n)}</td></tr>`).join('') + '</tbody></table>'
    : `<div class="empty">${T('noData')}</div>`;
}

function renderChart(series) {
  const box = $('chart');
  const W = Math.max(box.clientWidth || 900, 300), H = 230, padL = 44, padB = 26, padT = 10, padR = 8;
  const max = Math.max(4, ...series.map(s => s.ads + s.trk));
  // خطوة "جميلة" (1/2/5 × 10^n) لأربعة خطوط شبكة بأرقام صحيحة
  const raw = max / 4, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 5, 10].map(m => m * mag).find(v => v >= raw && Number.isInteger(v)) || Math.ceil(raw);
  const top = step * 4;
  const iw = W - padL - padR, ih = H - padT - padB;
  const bw = iw / series.length, barW = Math.min(34, bw * 0.62);
  const y = (v) => padT + ih - (v / top) * ih;
  const rtl = lang === 'ar';
  const xOf = (i) => padL + (rtl ? (series.length - 1 - i) : i) * bw + (bw - barW) / 2;
  let g = '';
  for (let i = 0; i <= 4; i++) {
    const v = top * i / 4, yy = y(v);
    g += `<line x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}" stroke="#2e2860" stroke-width="1"/>`;
    g += `<text x="${padL - 8}" y="${yy + 4}" fill="#8f88c0" font-size="11" text-anchor="end">${N(Math.round(v))}</text>`;
  }
  // قطعة سفلية (إعلانات) + فجوة 2px + قطعة علوية (متعقّبون) بطرف مدوّر 4px
  const seg = (x, y0, y1, color, roundTop) => {
    const h = y1 - y0; if (h <= 0.5) return '';
    if (!roundTop) return `<rect x="${x}" y="${y0}" width="${barW}" height="${h}" fill="${color}"/>`;
    const r = Math.min(4, h, barW / 2);
    return `<path d="M${x},${y1} V${y0 + r} Q${x},${y0} ${x + r},${y0} H${x + barW - r} Q${x + barW},${y0} ${x + barW},${y0 + r} V${y1} Z" fill="${color}"/>`;
  };
  series.forEach((s, i) => {
    const x = xOf(i);
    const yAds = y(s.ads), yTot = y(s.ads + s.trk), base = y(0);
    const hasTrk = s.trk > 0 && base - yTot - (base - yAds) > 2;
    g += seg(x, yAds, base, 'var(--c-ads)', !hasTrk);
    if (hasTrk) g += seg(x, yTot, yAds - 2, 'var(--c-trk)', true);
    if (i % 2 === (series.length - 1) % 2) {
      const lbl = s.dt.toLocaleDateString(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'numeric' });
      g += `<text x="${x + barW / 2}" y="${H - 6}" fill="#8f88c0" font-size="11" text-anchor="middle">${lbl}</text>`;
    }
    g += `<rect class="hit" data-i="${i}" x="${padL + (rtl ? (series.length - 1 - i) : i) * bw}" y="${padT}" width="${bw}" height="${ih}" fill="transparent"/>`;
  });
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${g}</svg>`;
  const tip = $('tip');
  box.querySelectorAll('.hit').forEach(r => {
    r.addEventListener('mousemove', (e) => {
      const s = series[+r.dataset.i];
      tip.hidden = false;
      tip.innerHTML = `<b>${s.dt.toLocaleDateString(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</b>
        <div class="r"><span class="sw" style="background:var(--c-ads)"></span>${T('chartAds')}: ${N(s.ads)}</div>
        <div class="r"><span class="sw" style="background:var(--c-trk)"></span>${T('chartTrackers')}: ${N(s.trk)}</div>`;
      const pr = box.parentElement.getBoundingClientRect();
      tip.style.left = Math.min(e.clientX - pr.left + 14, pr.width - 170) + 'px';
      tip.style.top = (e.clientY - pr.top - 10) + 'px';
      r.setAttribute('fill', 'rgba(255,255,255,.04)');
    });
    r.addEventListener('mouseleave', () => { tip.hidden = true; r.setAttribute('fill', 'transparent'); });
  });
}
$('chartToggle').onclick = () => { showTable = !showTable; renderOverview(); };
$('clearStats').onclick = async () => { if (confirm(T('confirmClearStats'))) { await send({ type: 'clearStats' }); load(); } };
window.addEventListener('resize', () => D && renderOverview());

/* ---------------- السجل ---------------- */
const kindName = (k) => T('k_' + k);
const fmt = (t) => gbFmtTime(lang, t);
function filteredLog() {
  const k = $('fKind').value, q = $('fSite').value.trim().toLowerCase();
  return D.log.filter(e => (k === 'all' || (k === 'caught') === e.caught) && (!q || e.site.includes(q)));
}
function renderLog() {
  const L = D.log;
  $('cCaught').textContent = N(L.filter(e => e.caught).length);
  $('cAttempt').textContent = N(L.filter(e => !e.caught).length);
  $('c24').textContent = N(L.filter(e => Date.now() - e.t < 86400000).length);
  $('cLearned').textContent = N(Object.values(D.adaptive).reduce((n, a) => n + (a.learned || []).length + (a.antiHosts || []).length, 0));
  const rows = filteredLog();
  $('rows').innerHTML = rows.length ? rows.slice(0, 500).map(e => `
    <tr><td>${fmt(e.t)}</td>
      <td class="site" title="${esc(e.url)}">${esc(e.site)}${e.frameHost && e.frameHost !== e.site ? '<br><small>iframe: ' + esc(e.frameHost) + '</small>' : ''}</td>
      <td><span class="tag ${e.caught ? 'caught' : 'attempt'}">${T(e.caught ? 'resCaught' : 'resAttempt')}</span></td>
      <td>${esc(kindName(e.kind))}</td><td class="detail">${esc(e.detail)}</td>
      <td class="act">${(e.actions || []).map(a => esc(gbAction(lang, a))).join('<br>') || '—'}</td></tr>`).join('')
    : `<tr><td colspan="6" class="empty">${T('emptyLog')}</td></tr>`;
  const sites = Object.entries(D.adaptive).sort((a, b) => b[1].catches - a[1].catches);
  $('adaptive').innerHTML = sites.length ? sites.map(([h, a]) => {
    const last = (a.history || []).slice(-1)[0];
    return `<tr><td class="site">${esc(h)}</td><td>${N(a.catches)}</td>
      <td><select data-h="${esc(h)}" class="lvlSel">${[1, 2, 3].map(l => `<option ${l === a.level ? 'selected' : ''}>${l}</option>`).join('')}</select></td>
      <td class="detail">${(a.learned || []).map(esc).join('<br>') || '—'}</td><td class="detail">${(a.antiHosts || []).map(esc).join('<br>') || '—'}</td>
      <td>${last ? fmt(last.t) : '—'}</td><td><button class="ghost reset" data-h="${esc(h)}">${T('reset')}</button></td></tr>`;
  }).join('') : `<tr><td colspan="7" class="empty">${T('noSites')}</td></tr>`;
}
$('fKind').onchange = renderLog;
$('fSite').oninput = renderLog;
$('exportCsv').onclick = () => {
  const head = [T('thTime'), T('thSite'), 'iframe', T('thUrl'), T('thResult'), T('thMethod'), T('thDetail'), T('thAction'), T('thLevelAfter')];
  const q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const lines = filteredLog().map(e => [fmt(e.t), e.site, e.frameHost, e.url, T(e.caught ? 'resCaught' : 'resAttempt'), kindName(e.kind), e.detail,
    (e.actions || []).map(a => gbAction(lang, a)).join(' | '), e.levelAfter].map(q).join(','));
  download(new Blob(['﻿' + [head.map(q).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' }), 'Sarab-log-' + new Date().toISOString().slice(0, 10) + '.csv');
};
$('clearLog').onclick = async () => { if (confirm(T('confirmClear'))) { await send({ type: 'clearLog' }); load(); } };
document.addEventListener('change', async (e) => {
  if (e.target.classList.contains('lvlSel')) { await send({ type: 'setLevel', host: e.target.dataset.h, level: Number(e.target.value) }); load(); }
});
document.addEventListener('click', async (e) => {
  const t = e.target;
  if (t.classList.contains('reset')) { await send({ type: 'resetSite', host: t.dataset.h }); load(); }
});

/* ---------------- القوائم (فكرة 1) ---------------- */
function renderLists() {
  const s = D.listSummary;
  $('listSummary').textContent = s ? T('listsSummary', N(s.rules), N(s.domains)) + (s.phish ? ' ' + T('listsPhish', N(s.phish)) : '') + (s.truncated ? ' ' + T('listsTrunc') : '') : '';
  const cat = { ads: 'catAds', trackers: 'catTrackers', anti: 'catAnti', cookie: 'catCookie', phishing: 'catPhishing', annoy: 'catAnnoy' };
  $('lists').innerHTML = D.lists.map(l => {
    const featOff = l.feature && !D.settings[l.feature];
    const c = l.counts;
    const status = featOff ? `<span class="tag idle">${T('stOffFeature')}</span>` : l.error ? `<span class="tag err" title="${esc(l.error)}">⚠ ${esc(l.error)}</span>`
      : l.lastUpdate ? `<span class="tag okt">${T('stOk')}</span>` : `<span class="tag idle">${T('stNever')}</span>`;
    return `<tr>
      <td><label class="switch"><input type="checkbox" class="listToggle" data-id="${l.id}" ${l.enabled ? 'checked' : ''}><span class="slider"></span></label></td>
      <td><b>${esc(l.name)}</b><br><small class="hint ltr" dir="ltr">${esc(l.url)}</small></td>
      <td>${T(cat[l.cat] || 'catAds')}</td>
      <td class="num">${c ? N(c.domains + c.rules + c.cosmetic) : '—'}</td>
      <td>${l.lastUpdate ? fmt(l.lastUpdate) : '—'}</td><td>${status}</td>
      <td>${l.builtin ? '' : `<button class="ghost rmList" data-id="${l.id}">${T('remove')}</button>`}</td></tr>`;
  }).join('');
}
$('updateLists').onclick = async () => {
  const b = $('updateLists'); b.disabled = true; b.textContent = T('updating');
  await send({ type: 'updateLists' });
  b.disabled = false; b.textContent = T('updateNow');
  load();
};
document.addEventListener('change', async (e) => {
  if (e.target.classList.contains('listToggle')) { await send({ type: 'setListEnabled', id: e.target.dataset.id, enabled: e.target.checked }); load(); }
});
document.addEventListener('click', async (e) => {
  if (e.target.classList.contains('rmList')) { await send({ type: 'removeList', id: e.target.dataset.id }); load(); }
});
$('addList').onclick = async () => {
  const url = $('listUrl').value.trim();
  if (!/^https:\/\//.test(url)) { $('listUrl').focus(); return; }
  $('addList').disabled = true;
  await send({ type: 'addList', url, name: $('listName').value.trim() });
  $('addList').disabled = false; $('listUrl').value = ''; $('listName').value = '';
  load();
};

/* ---------------- الخصوصية والمزايا ---------------- */
const FEATURES = [['phishing', 'fPhishing'], ['twitch', 'fTwitch'], ['cleanUrls', 'fClean'], ['annoyances', 'fAnnoy'], ['hideChat', 'fChat'], ['trackers', 'fTrackers'], ['fingerprint', 'fFingerprint'], ['cookies', 'fCookies'], ['popups', 'fPopups'],
  ['videoAds', 'fVideo'], ['notify', 'fNotify'], ['autoLearn', 'fLearn'], ['updateCheck', 'fUpdate']];
function renderFeatures() {
  $('features').innerHTML = FEATURES.map(([k, l]) => `
    <div class="feat"><label class="switch"><input type="checkbox" class="featToggle" data-k="${k}" ${D.settings[k] ? 'checked' : ''}><span class="slider"></span></label>
      <div><b>${T(l)}</b><p>${T(l + 'D')}</p></div></div>`).join('');
}
document.addEventListener('change', async (e) => {
  if (e.target.classList.contains('featToggle')) { await send({ type: 'saveSettings', settings: { [e.target.dataset.k]: e.target.checked } }); load(); }
});

/* ---------------- المواقع ---------------- */
function renderSites() {
  const li = (h, cls, label) => `<li><span class="ltr">${esc(h)}</span><button class="ghost ${cls}" data-h="${esc(h)}">${label}</button></li>`;
  $('pausedList').innerHTML = D.allowlist.length ? D.allowlist.map(h => li(h, 'resumeSite', T('resume'))).join('') : `<li>${T('none')}</li>`;
  const fs = D.settings.focusSites || [];
  $('focusList').innerHTML = fs.length ? fs.map(h => li(h, 'rmFocus', T('remove'))).join('') : `<li>${T('none')}</li>`;
}
document.addEventListener('click', async (e) => {
  const t = e.target;
  if (t.classList.contains('resumeSite')) { await send({ type: 'toggleSite', host: t.dataset.h }); load(); }
  if (t.classList.contains('rmFocus')) { await send({ type: 'toggleFocusSite', host: t.dataset.h }); load(); }
});

/* ---------------- الجدولة (فكرة 10) ---------------- */
function scheduleActive(s) {
  if (!s.enabled) return false;
  const now = new Date(), day = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
  const toMin = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  const a = toMin(s.from), b = toMin(s.to);
  const inRange = a <= b ? (mins >= a && mins < b) : (mins >= a || mins < b);
  const ref = (a <= b || mins >= a) ? day : (day + 6) % 7;
  return inRange && (!s.days.length || s.days.includes(ref));
}
function renderSchedule() {
  const days = T('days');
  if (!$('schDays').children.length || $('schDays').dataset.lang !== lang) {
    $('schDays').innerHTML = days.map((d, i) => `<label><input type="checkbox" value="${i}" checked>${d}</label>`).join('');
    $('schDays').dataset.lang = lang;
  }
  const list = D.settings.schedules || [];
  $('schedList').innerHTML = list.length ? list.map(s => {
    const act = scheduleActive(s);
    const dl = s.days.length === 7 || !s.days.length ? T('everyDay') : s.days.map(i => days[i]).join('، ');
    return `<li><span><b class="ltr">${esc(s.site)}</b> — ${esc(s.from)} → ${esc(s.to)} • ${dl}</span>
      <span><span class="tag ${act ? 'okt' : 'idle'}">${T(act ? 'schedActive' : 'schedIdle')}</span>
      <label class="switch" style="display:inline-block;vertical-align:middle;margin:0 8px"><input type="checkbox" class="schToggle" data-id="${s.id}" ${s.enabled ? 'checked' : ''}><span class="slider"></span></label>
      <button class="ghost schDel" data-id="${s.id}">${T('remove')}</button></span></li>`;
  }).join('') : `<li>${T('schedEmpty')}</li>`;
}
$('schAdd').onclick = async () => {
  let site = $('schSite').value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '');
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(site)) { $('schSite').focus(); return; }
  const days = [...$('schDays').querySelectorAll('input:checked')].map(i => +i.value);
  const list = (D.settings.schedules || []).concat([{ id: 's' + Date.now().toString(36), site, from: $('schFrom').value || '00:00', to: $('schTo').value || '23:59', days, enabled: true }]);
  await send({ type: 'saveSettings', settings: { schedules: list } });
  $('schSite').value = '';
  load();
};
document.addEventListener('change', async (e) => {
  if (e.target.classList.contains('schToggle')) {
    const list = (D.settings.schedules || []).map(s => s.id === e.target.dataset.id ? { ...s, enabled: e.target.checked } : s);
    await send({ type: 'saveSettings', settings: { schedules: list } }); load();
  }
});
document.addEventListener('click', async (e) => {
  if (e.target.classList.contains('schDel')) {
    const list = (D.settings.schedules || []).filter(s => s.id !== e.target.dataset.id);
    await send({ type: 'saveSettings', settings: { schedules: list } }); load();
  }
});

/* ---------------- النسخ الاحتياطي (فكرة 2) ---------------- */
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$('exportBk').onclick = async () => {
  const data = await send({ type: 'exportData', includeLog: $('bkLog').checked });
  download(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }), 'Sarab-backup-' + new Date().toISOString().slice(0, 10) + '.json');
};
$('importBk').onclick = () => $('bkFile').click();
$('bkFile').onchange = async () => {
  const f = $('bkFile').files[0]; if (!f) return;
  try {
    const obj = JSON.parse(await f.text());
    const r = await send({ type: 'importData', data: obj, mode: $('bkMode').value });
    $('bkMsg').textContent = r && r.ok ? T('importOk') : T('importErr');
  } catch (e) { $('bkMsg').textContent = T('importErr'); }
  $('bkFile').value = '';
  load();
};

/* ---------------- حول والتحديثات (فكرة 12) ---------------- */
function renderAbout() {
  $('ver').textContent = D.version;
  $('updBar').hidden = !!D.fromStore; $('storeUpd').hidden = !D.fromStore;
  $('repoLink').href = 'https://github.com/' + D.repo;
  showUpd(D.updateInfo);
}
function showUpd(u) {
  if (!u) { $('updMsg').textContent = ''; return; }
  const when = u.checked ? ' • ' + T('lastCheck', fmt(u.checked)) : '';
  if (u.available) {
    $('updMsg').innerHTML = `<b style="color:var(--sun)">${esc(T('updAvail', u.latest))}</b> — <a href="${esc(u.zip || u.url)}" target="_blank">${T('updateGet')}</a>${esc(when)}`;
    $('updHow').hidden = false;
  } else {
    $('updMsg').textContent = (u.status === 'no-release' ? T('noRelease') : u.status === 'error' ? T('updErr') : T('upToDate')) + when;
  }
}
$('checkUpd').onclick = async () => { $('checkUpd').disabled = true; showUpd(await send({ type: 'checkUpdate' })); $('checkUpd').disabled = false; };

/* ---------------- حالة userScripts ---------------- */
async function renderUserScripts() {
  const r = await send({ type: 'userScriptsStatus' });
  $('usBanner').hidden = !!(r && r.ready);
  $('usOk').hidden = !(r && r.ready);
  $('usOpen').onclick = () => chrome.tabs.create({ url: 'chrome://extensions/?id=' + (r && r.id) });
}

/* ---------------- مشاركة القواعد المتعلَّمة (قائمة التخفّي المشتركة) ---------------- */
function learnedRulesText() {
  const lines = [];
  for (const [site, a] of Object.entries(D.adaptive || {})) {
    const sels = a.learned || [], anti = a.antiHosts || [];
    if (!sels.length && !anti.length) continue;
    lines.push('! ' + site);
    for (const s of sels) lines.push(site + '##' + s);
    for (const h of anti) lines.push('||' + h + '^');
  }
  return lines.join('\n');
}
$('shareRules').onclick = () => {
  const txt = learnedRulesText();
  $('shareTxt').value = txt || T('shareEmpty');
  $('shareCopy').disabled = $('shareSend').disabled = !txt;
  $('shareMsg').textContent = '';
  $('shareDlg').showModal();
};
$('shareClose').onclick = () => $('shareDlg').close();
$('shareCopy').onclick = async () => { await navigator.clipboard.writeText($('shareTxt').value); $('shareMsg').textContent = T('shareCopied'); };
$('shareSend').onclick = async () => {
  const txt = $('shareTxt').value;
  const sites = Object.keys(D.adaptive || {}).filter(s => (D.adaptive[s].learned || []).length || (D.adaptive[s].antiHosts || []).length);
  const base = 'https://github.com/' + D.repo + '/issues/new?template=rules.yml&title=' + encodeURIComponent('[Rules] ' + sites.slice(0, 3).join(', ')) +
    '&site=' + encodeURIComponent(sites.join(', '));
  let url = base + '&rules=' + encodeURIComponent(txt);
  if (url.length > 7500) { await navigator.clipboard.writeText(txt); $('shareMsg').textContent = T('shareLong'); url = base; }
  chrome.tabs.create({ url });
};

/* ---------------- اللغة والتحديث المباشر ---------------- */
$('lang').onchange = async () => { await send({ type: 'saveSettings', settings: { lang: $('lang').value } }); load(); };
let reloadTimer = null;
chrome.storage.onChanged.addListener(() => { clearTimeout(reloadTimer); reloadTimer = setTimeout(load, 800); });
route();
load().then(renderUserScripts);
