# Sarab — Chrome Web Store listing

Copy each field into the Chrome Web Store Developer Dashboard.

---

## Store listing

**Name (from manifest):** Sarab — The ad blocker sites can’t see
**Arabic name:** سراب | Sarab — حاجب إعلانات لا تراه المواقع

**Category:** Privacy & Security
**Languages:** English (default), Arabic

**Short description (manifest, ≤132):**
- EN: Blocks ads, trackers & phishing while staying invisible to anti-adblock walls. Twitch ads, cookie banners, privacy.
- AR: يحجب الإعلانات والمتعقّبين والتصيّد دون أن تكتشفه المواقع، مع إعلانات تويتش ونوافذ الكوكيز وحماية الخصوصية.

### Detailed description — English

Sarab (“mirage” in Arabic) is an ad blocker built to stay invisible. Most blockers stop ads and the site notices the failure, then shows a “please disable your ad blocker” wall. Sarab blocks the same ads, but the page sees a mirage: ad libraries that loaded fine and requests that succeeded, while nothing actually reached you.

STEALTH BLOCKING
• Daily-updated community lists: EasyList, Liste AR (Arabic), EasyPrivacy, uBlock filters, Adblock Warning Removal list
• Harmless stand-ins for ad and analytics libraries, so sites don’t break or notice
• Anti-detection scriptlets that neutralize anti-adblock scripts before they run
• Defuses Admiral, AdRecover, BlockAdBlock/FuckAdBlock and similar tools

LEARNS FROM EVERY DETECTION
• Logs when and where a site tried to catch it
• Learns automatically: hides the warning in advance, neutralizes the detection script, raises a per-site stealth level
• “I was detected here” button for anything it missed
• Optional sharing of learned rules with the Sarab community list

PRIVACY & SAFETY
• Phishing and malware site protection with a clear warning page
• Tracker blocking with a per-site “who tracks you here” panel
• Fingerprint protection (Canvas, WebGL, audio)
• Clean URLs: removes utm_, fbclid, gclid and other tracking codes
• Auto-reject cookie banners

LESS NOISE
• Twitch stream ads and YouTube video ads
• Popups and ad tabs
• Annoyances: notification prompts, newsletter popups, floating videos, “open in app” banners, optional chat-bubble hiding
• “I’m in a hurry” mode: just the main content

YOUR CONTROL
• Statistics dashboard: today, this month, since install, data and time saved
• Per-site on/off, schedules, element picker, backup & restore
• Full English and Arabic interface

No account. No data collection. Everything stays on your device.
Created by Ali Almutleeg.

### الوصف التفصيلي — العربية

سراب حاجب إعلانات صُمّم ليبقى غير مرئي. أغلب الحواجب تمنع الإعلان فيلاحظ الموقع الفشل ويعرض نافذة "أوقف حاجب الإعلانات". سراب يحجب نفس الإعلانات، لكن الموقع يرى سرابًا: مكتبات إعلانية تحمّلت بنجاح وطلبات نجحت، بينما لم يصلك شيء منها.

حجب خفي
• قوائم مجتمعية تتحدّث يوميًا: EasyList، القائمة العربية Liste AR، EasyPrivacy، قوائم uBlock، وقائمة إزالة تحذيرات الحاجب
• بدائل وهمية للمكتبات الإعلانية حتى لا تتعطل المواقع ولا تلاحظ
• سكربتات مضادة تعطّل أدوات كشف الحاجب قبل أن تعمل
• يحيّد Admiral وAdRecover وBlockAdBlock وغيرها

يتعلّم من كل محاولة كشف
• سجل بمتى وأين حاول موقع اكتشافه
• تعلّم تلقائي: يخفي التحذير مسبقًا، ويحيّد سكربت الكشف، ويرفع مستوى التخفي للموقع
• زر "تم اكتشافي هنا" لأي شيء فاته
• مشاركة اختيارية للقواعد المتعلَّمة مع قائمة سراب المشتركة

الخصوصية والأمان
• حماية من مواقع التصيّد والبرمجيات الخبيثة مع صفحة تحذير واضحة
• حجب المتعقّبين مع لوحة "من يتعقّبك هنا؟"
• حماية من بصمة المتصفح (Canvas وWebGL والصوت)
• تنظيف الروابط من utm_ وfbclid وgclid وغيرها
• رفض نوافذ الكوكيز تلقائيًا

إزعاج أقل
• إعلانات بث تويتش وإعلانات فيديو يوتيوب
• النوافذ المنبثقة وتبويبات الإعلانات
• طلبات الإشعارات، نوافذ النشرة البريدية، الفيديو العائم، شرائط "افتح في التطبيق"، وإخفاء اختياري لأزرار الدردشة
• وضع "أنا مستعجل": المحتوى الأساسي فقط

تحكّمك الكامل
• لوحة إحصائيات: اليوم والشهر ومنذ التثبيت، والبيانات والوقت الموفّر
• تشغيل/إيقاف لكل موقع، جدولة، أداة اختيار العناصر، نسخ احتياطي
• واجهة كاملة بالعربية والإنجليزية

بدون حساب، وبدون جمع بيانات. كل شيء يبقى على جهازك.
إعداد علي المطلق.

---

## Graphics (folder `store/`)
- Icon 128×128: `icons/128.png` (inside the package)
- Screenshots 1280×800: `store/en/*.png` (English listing), `store/ar/*.png` (Arabic listing)
- Small promo tile 440×280: `store/promo_small_440x280.png`
- Marquee 1400×560: `store/promo_marquee_1400x560.png`

---

## Privacy practices tab

**Single purpose:**
Sarab blocks ads, trackers and malicious (phishing/malware) sites and hides page annoyances, while preventing websites from detecting that content is being blocked.

**Permission justifications:**
- **declarativeNetRequest / declarativeNetRequestWithHostAccess:** Block ad, tracker and phishing requests and redirect ad scripts to harmless local stand-ins, using the user’s enabled filter lists.
- **declarativeNetRequestFeedback:** Show how many requests were blocked on the current tab in the popup.
- **storage / unlimitedStorage:** Store settings, statistics, the detection log and downloaded filter lists (several MB) locally.
- **scripting:** Inject cosmetic (hiding) CSS and anti-detection scripts into pages, and register content scripts based on the user’s settings.
- **userScripts:** Run anti-detection scriptlets from the user’s filter lists at document start, before a site’s own anti-adblock code, on the sites those lists target. The code is bundled in the extension; lists only provide parameters. The user enables it with the “Allow User Scripts” toggle.
- **tabs:** Read the current tab’s address to show per-site status and to reload a tab after the user changes a setting.
- **webNavigation:** Detect ad popups/tabs opened by a page so they can be closed, and reset per-tab counters on navigation.
- **webRequest:** Observe (not modify) which requests were blocked to build the statistics and the per-site tracker list.
- **notifications:** Tell the user when a site detected the blocker (can be turned off).
- **alarms:** Refresh filter lists daily and apply user schedules.
- **Host permissions (<all_urls>):** An ad blocker must work on every site the user visits; all processing is local.

**Remote code:** No. All executable code is included in the package. Filter lists are data (patterns and parameters), not code.

**Data usage:** Sarab does not collect or transmit any user data. Tick none of the data categories. Certify: not sold, not used for unrelated purposes, not used for creditworthiness.

**Privacy policy URL:** https://ali4777.github.io/sarab/privacy.html
