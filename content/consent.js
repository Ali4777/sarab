/* Sarab — رفض نوافذ الكوكيز تلقائيًا (سكربت معزول، كل الإطارات).
   يضغط "رفض" في منصات الموافقة المعروفة، أو زر رفض واضح داخل نافذة كوكيز.
   لا يضغط "قبول" أبدًا. إذا لم يوجد زر رفض: تُخفى النافذة بقواعد قائمة الكوكيز. */
(function () {
  'use strict';
  if (window.__sarabConsent) return;
  window.__sarabConsent = true;

  const KNOWN = [
    '#onetrust-reject-all-handler', '.ot-pc-refuse-all-handler',
    '#CybotCookiebotDialogBodyButtonDecline', '#CybotCookiebotDialogBodyLevelButtonLevelOptinDeclineAll',
    '#didomi-notice-disagree-button', '.didomi-continue-without-agreeing',
    '.sp_choice_type_13', 'button[title="Reject All"]', 'button[title="Reject all"]',
    '.fc-cta-do-not-consent', '.cky-btn-reject', '.cmplz-deny', '.osano-cm-denyAll', '.iubenda-cs-reject-btn',
    '[data-tid="banner-decline"]', '#axeptio_btn_dismiss', '#truste-consent-required', '.cm-btn-decline',
    '#cookiescript_reject', '.moove-gdpr-infobar-reject-btn', '#wt-cli-reject-btn', '.cc-deny',
    '[data-cookiefirst-action="reject"]', '.js-cookie-consent-reject', '#ccc-reject-settings', '.uc-deny-button',
    '[data-testid="uc-deny-all-button"]', '#cmpbntnotxt', '.evidon-banner-declinebutton', '#tarteaucitronAllDenied2'
  ];
  const REJECT = /^(reject|reject all|reject all cookies|reject cookies|decline|decline all|decline cookies|deny|deny all|refuse|refuse all|disagree|i disagree|do not agree|i do not agree|do not consent|don'?t accept|necessary only|only necessary|strictly necessary only|only essential|essential only|essential cookies only|use necessary cookies only|use essential cookies only|accept necessary only|accept only necessary|allow necessary only|allow essential only|necessary cookies only|continue without (accepting|agreeing)|rechazar|rechazar todo|tout refuser|refuser|ablehnen|alle ablehnen|nur notwendige|rifiuta|rifiuta tutto|weigeren|alles weigeren|رفض|رفض الكل|رفض الجميع|رفض الكل والمتابعة|رفض ملفات تعريف الارتباط|رفض جميع ملفات تعريف الارتباط|الضرورية فقط|الأساسية فقط|ملفات الارتباط الضرورية فقط|متابعة دون قبول|المتابعة دون قبول|لا أوافق)$/i;
  const CONTAINER = '[id*="cookie" i],[class*="cookie" i],[id*="consent" i],[class*="consent" i],[id*="gdpr" i],[class*="gdpr" i],[aria-label*="cookie" i],[aria-label*="consent" i],[id*="privacy" i][class*="banner" i],[class*="cmp" i]';
  const TOPIC = /cookie|consent|gdpr|privacy|tracking|ملفات تعريف الارتباط|ملفات الارتباط|الكوكيز|الخصوصية|موافقة/i;

  let done = false;
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const clean = (t) => String(t || '').replace(/\s+/g, ' ').replace(/[›»→✕×!.]+$/g, '').trim();
  const click = (el) => {
    if (done || !el || !visible(el)) return false;
    done = true;
    try { el.click(); } catch (e) { return false; }
    chrome.runtime.sendMessage({ type: 'stat', kind: 'cookies' }).catch(() => {});
    // إعادة التمرير إن كانت النافذة تقفله
    setTimeout(() => {
      for (const n of [document.documentElement, document.body]) {
        if (n && getComputedStyle(n).overflow === 'hidden') n.style.setProperty('overflow', 'auto', 'important');
      }
    }, 600);
    return true;
  };

  const tryKnown = () => {
    for (const sel of KNOWN) { const el = document.querySelector(sel); if (el && click(el)) return true; }
    const uc = document.querySelector('#usercentrics-root, #usercentrics-cmp-ui');
    const sr = uc && uc.shadowRoot;
    if (sr) { const b = sr.querySelector('[data-testid="uc-deny-all-button"], button.uc-deny-button'); if (b && click(b)) return true; }
    return false;
  };
  const tryGeneric = () => {
    const boxes = document.querySelectorAll(CONTAINER + ',[role="dialog"],[aria-modal="true"]');
    for (const box of boxes) {
      if (!visible(box)) continue;
      const txt = (box.innerText || '').slice(0, 3000);
      if (!TOPIC.test(txt)) continue;
      for (const b of box.querySelectorAll('button, a[role="button"], [role="button"], input[type="button"], input[type="submit"], a')) {
        const label = clean(b.innerText || b.value || b.getAttribute('aria-label'));
        if (label && label.length <= 60 && REJECT.test(label) && click(b)) return true;
      }
    }
    return false;
  };
  const attempt = () => { if (!done) { try { tryKnown() || tryGeneric(); } catch (e) {} } };

  const start = () => {
    attempt();
    let n = 0;
    const iv = setInterval(() => { attempt(); if (done || ++n > 20) clearInterval(iv); }, 700);
    const mo = new MutationObserver(() => { if (done) return mo.disconnect(); attempt(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => mo.disconnect(), 30000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
