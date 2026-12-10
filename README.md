<p align="center"><img src="icons/512.png" width="140" alt="Sarab"></p>
<h1 align="center">Sarab | سراب</h1>
<p align="center"><b>The ad blocker sites can’t see — حاجب إعلانات لا تراه المواقع</b></p>
<p align="center">Created By <a href="https://www.linkedin.com/in/ali-almutleeg-4b5b35156/">Ali Almutleeg</a></p>

---

## 🇸🇦 بالعربية

**سراب** إضافة متصفح (Brave / Chrome / Edge) تحجب الإعلانات والمتعقّبين، وتخدع أدوات كشف الحاجب: يرى الموقع "سرابًا" من إعلانات تحمّلت بنجاح، بينما لم يتحمّل شيء فعليًا.

### المزايا
| | |
|---|---|
| 🛡️ **حجب خفي** | السكربتات الإعلانية تُستبدل ببدائل وهمية تعمل "بنجاح"، وطلبات الإعلانات ترجع 200 فارغة، ولا تُلمس عناصر الطُعم. |
| 🧠 **يتعلّم من الاصطياد** | سجل لكل مرة يُكتشف فيها، ويتعلّم تلقائيًا: يخفي النافذة مسبقًا، ويحيّد سكربت المكافحة (Admiral، AdRecover…)، ويرفع مستوى التخفي. |
| 📚 **قوائم عالمية** | EasyList، Liste AR العربية، EasyPrivacy، قائمة مكافحة الكشف، قائمة الكوكيز — تتحدّث تلقائيًا كل يوم، مع دعم قوائم خاصة. |
| 🧩 **سكربتات مضادة** | يدعم أوامر `+js()` و`#$#` من قوائم uBlock وABP لتعطيل كشف الحاجب قبل أن يعمل (يحتاج خيار Allow User Scripts). |
| 🤝 **قائمة تخفٍّ مشتركة** | `filters/sarab.txt`: قواعد يشاركها المستخدمون من لوحة سراب، تُراجع وتُدمج تلقائيًا بوسم `approved`. |
| 🔗 **تنظيف الروابط** | يحذف utm_ وfbclid وgclid وغيرها من الروابط. |
| 🔕 **حجب الإزعاجات** | طلبات الإشعارات، نوافذ النشرة البريدية، الفيديو العائم، شرائط "افتح في التطبيق"، وإخفاء اختياري للدردشة. |
| 🎮 **إعلانات تويتش** | يحجب الإعلانات المدموجة داخل البث: ينتقل لنسخة بلا إعلان من نفس البث، أو يحذف مقاطع الإعلان. |
| 🛡️ **الحماية من التصيّد** | يمنع فتح مواقع التصيّد والبرمجيات الخبيثة (قوائم تتحدّث يوميًا) ويعرض صفحة تحذير. |
| 🕵️ **حجب المتعقّبين** | Google Analytics، Facebook Pixel، Hotjar وغيرها، مع قائمة "من يتعقّبك هنا؟" لكل موقع. |
| 🧬 **الحماية من البصمة** | ضجيج غير مرئي على Canvas وWebGL والصوت؛ كل موقع يرى بصمة مختلفة. |
| 🍪 **رفض الكوكيز تلقائيًا** | يضغط "رفض" في OneTrust وCookiebot وDidomi وSourcepoint وغيرها. |
| 🚫 **النوافذ المنبثقة** | يمنع النوافذ بدون نقرة ويغلق تبويبات الإعلانات. |
| 🎬 **إعلانات الفيديو** | يوتيوب + مشغّلات IMA وVideo.js وJW Player. |
| ⚡ **وضع "أنا مستعجل"** | يُظهر المحتوى الأساسي فقط، ويمكن تثبيته لموقع. |
| 📊 **إحصائيات** | اليوم والشهر ومنذ التثبيت، البيانات والوقت الموفّر، أكثر المواقع والجهات. |
| ⏰ **جدولة** | أوقف الحماية على موقع في أوقات محددة. |
| 💾 **نسخ احتياطي** | تصدير واستيراد كل الإعدادات والقواعد المتعلَّمة بين الأجهزة. |
| 🔔 **تحديثات** | يتحقق من GitHub وينبّهك بالإصدارات الجديدة. |
| 🌐 **لغتان** | عربي وإنجليزي بالكامل. |

### التثبيت
1. نزّل أحدث إصدار من [Releases](../../releases/latest) وفك الضغط في مجلد ثابت.
2. افتح `brave://extensions` (أو `chrome://extensions`) وفعّل **وضع المطوّر**.
3. اضغط **Load unpacked** واختر المجلد.

### التحديث
نزّل الإصدار الجديد، فك الضغط فوق المجلد نفسه، ثم اضغط ↻ **Reload** على الإضافة. إعداداتك وسجلّك يبقون كما هم.

---

## 🇬🇧 English

**Sarab** (“mirage”) is a Manifest V3 browser extension for Brave, Chrome and Edge. It blocks ads and trackers while fooling anti-adblock tools: the site sees a *mirage* of ads that loaded fine, while nothing actually did.

**Highlights:** anti-detection scriptlets (uBO `+js()` and ABP `#$#`, run via the userScripts API), a shared community stealth list with an approval workflow, URL tracking-parameter cleaning, annoyance blocking, Twitch ad blocking (stream-level, with ad-free backup streams), phishing & malware site protection with a warning page, stealth blocking with fake ad libraries (GPT, AdSense, Analytics, FuckAdBlock, Admiral, AdRecover), a detection log with auto-learning and stealth levels, daily-updated community filter lists (EasyList, Liste AR, EasyPrivacy, anti-adblock, cookie list), tracker blocking with a per-site “who tracks you” panel, fingerprint protection, cookie-banner auto-reject, popup blocking, video-ad skipping, “I’m in a hurry” focus mode, statistics dashboard, per-site schedules, backup export/import, GitHub update checks, and a full Arabic/English UI.

**Install:** download the latest [release](../../releases/latest), unzip, open `chrome://extensions`, enable *Developer mode*, click *Load unpacked*.

### Project layout
```
manifest.json          Extension manifest (MV3)
background.js          Service worker: rules, lists, learning, stats, schedules, updates
lib/filters.js         Adblock-syntax → declarativeNetRequest compiler
content/stealth.js     Page-world stealth (fake fetch/XHR success, Admiral/FAB defusers, YouTube)
content/cleaner.js     Smart hiding, detection log, video ads, focus mode, element picker
content/fp.js          Fingerprint protection
content/consent.js     Cookie-banner auto-reject
content/popups.js      Popup blocking
content/twitch.js      Twitch stream-ad blocking (player worker hook)
content/annoy.js       Notification-prompt blocking
lib/scriptlets.js      Anti-detection scriptlet library
filters/sarab.txt      Sarab Community stealth list (served from this repo)
store/                 Chrome Web Store listing, screenshots and publishing guide
tools/build.sh         Builds the GitHub and Chrome Web Store packages
blocked/               Phishing warning page
stubs/                 Fake ad/analytics libraries served instead of the real ones
rules/                 Built-in ad and tracker rulesets
popup/, dashboard/     UI (Arabic / English)
docs/                  Landing page (GitHub Pages)
```

### Sharing rules
Users send learned rules from the dashboard as a GitHub issue (form: `rules.yml`). Add the `approved` label and the `Merge approved rules` action validates the lines and appends them to `filters/sarab.txt`, which every Sarab install downloads daily.

### Releasing
Push a tag like `v2.0.1` — the included GitHub Action builds both packages (GitHub and Chrome Web Store) and attaches them to a release. Installed copies of Sarab detect it within 12 hours.

### License
MIT © Ali Almutleeg
