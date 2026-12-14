# معجمي — قاموس كلمات ومصطلحات شخصي، محلي بالكامل

تطبيق ويب عربي (RTL) لحفظ الكلمات والمصطلحات، مع **حساب خاص لكل مستخدم**، وشرح
ومثال وتصنيف وحالة مراجعة وبطاقة عشوائية لاختبار الذاكرة. يدعم **الوضع الفاتح
والداكن**، و**ثلاث لغات للواجهة**: العربية والإنجليزية والفرنسية، ويتوفر أيضًا
كتطبيق **أندرويد** محلي.

الواجهة بـ **Angular 22**، وقاعدة البيانات **SQLite حقيقية تعمل داخل المتصفح** عبر
`sql.js` (WebAssembly)، وتُحفظ بايتاتها في **IndexedDB**. لا توجد واجهة API، ولا خادم
بيانات، ولا يحتاج التطبيق اتصالًا بالإنترنت بعد تحميل ملفاته.

![واجهة الدخول](shots/login-desktop.png)

## محلي بالكامل — ماذا يعني؟

```text
Angular (المتصفح)
   │
   ├── تسجيل الدخول والتحقق  →  Web Crypto (PBKDF2)
   ├── البيانات               →  SQLite/WASM داخل الصفحة
   └── الحفظ الدائم            →  IndexedDB على جهازك
```

- لا توجد طلبات `/api` ولا خادم Node للبيانات.
- كلمات المرور تُجزّأ في المتصفح ولا تُرسل لأي مكان.
- ملف SQLite يعيش داخل تخزين المتصفح، وليس على شبكة.
- `npm start` يشغّل **عارض ملفات محليًا فقط** لتقديم ملفات Angular وWASM؛ لا يقرأ
  ولا يكتب أي بيانات. المتصفحات تمنع تحميل WASM ووحدات ES من `file://` مباشرة.

> **مهم:** البيانات مرتبطة بالمتصفح والجهاز وعنوان التطبيق. فتح التطبيق من متصفح آخر
> أو من منفذ آخر (مثل 4200 بدل 4300) يعرض قاعدة محلية مختلفة.

## المزايا

- تسجيل حساب جديد، ودخول وخروج، وحساب تجريبي جاهز بضغطة واحدة.
- **قاموس منفصل لكل مستخدم**؛ كل استعلام مقيّد بـ `user_id`.
- إضافة وتعديل وحذف مع تحقق من الحقول الأساسية.
- اختيار اللغة/الموضوع من قائمة جاهزة (select) بدل الكتابة اليدوية، مع مواضيع: البيت، المدرسة، السفر، العمل، الصحة، الطعام، الطبيعة، الرياضة.
- بحث فوري في الكلمة والشرح والمثال والتصنيف، مع تطبيع عربي للتشكيل.
- تصفية حسب الحالة (`الكل` / `قيد المراجعة` / `تم الحفظ`) وحسب التصنيف.
- حفظ الكلمة بضغطة واحدة؛ تبقى محفوظة ولا تُرجع تلقائيًا إلى المراجعة.
- بطاقة عشوائية تخفي المعنى حتى الضغط على «إظهار المعنى»، وتُبقي الكلمات المحفوظة محفوظة.
- تصميم RTL/LTR متجاوب، وخطوط عربية محلية، وأحجام مريحة وواضحة على الهاتف.
- وضع فاتح ووضع داكن بألوان مريحة، مع حفظ الاختيار.
- واجهة بثلاث لغات: العربية، الإنجليزية، الفرنسية.
- تطبيق أندرويد عبر Capacitor، يعمل محليًا دون إنترنت.
- **تحدي يومي** بهدف قابل للضبط (1 أو 3 أو 5 بطاقات)، حلقة تقدّم، وسلسلة أيام.
- **مراجعة اليوم**: قائمة بالكلمات المستحقة، وتتقلّص تلقائيًا بعد كل بطاقة تُراجعها.
- **النطق الصوتي**: زر استماع لكل كلمة عبر محرك الصوت الأصلي في أندرويد (TTS).
- **تصدير المعجم**: ملف Excel/CSV عبر المشاركة على الهاتف، وتقرير PDF للطباعة على سطح المكتب.
- **إحصائيات فورية**: عدد الكلمات، المحفوظة، وقيد المراجعة.
- صفحة دخول ثابتة بلا تمرير، في وضعي الدخول وإنشاء الحساب، ومرتّبة ومركزة.
- أثناء الكتابة تختفي العناصر الثانوية تلقائيًا، فيبقى النموذج كاملًا فوق لوحة المفاتيح دون تمرير.
- شعار الصفحة العلوي حُذف من الدخول، وبقي زر إعدادات صغير مستقل.
- شريط علوي يتحرك مع الصفحة ويختفي عند التمرير، بدون sticky.
- زر «جرّب بطاقة عشوائية» يمرّر فعليًا إلى بطاقة المراجعة.
- نافذة إضافة الكلمة مركزية وثابتة، وزر الإضافة يبقى ظاهرًا أسفلها.
- لوحة الإعدادات على الهاتف bottom sheet أنيقة بمقبض، وتبدأ منخفضة مع تمرير داخلي.
- **حجم الخط** بثلاث درجات (عادي/كبير/أكبر).
- **هدف المراجعة اليومي** و**سلسلة الأيام** يُحفظان محليًا لكل مستخدم.
- هوية بصرية جديدة: شعار الكتاب المفتوح مع النقطة الذهبية والابتسامة، وألوان كحلية وذهبية ومرجانية.
- كلمات مرور محمية بـ **PBKDF2-SHA-256** (150,000 دورة) وملح عشوائي.
- جلسة محلية 30 يومًا برمز عشوائي؛ لا يُخزَّن الرمز نفسه في SQLite بل تجزئته.
- حساب تجريبي فيه 12 كلمة، والحساب الجديد يبدأ فارغًا.
- 9 اختبارات للواجهة والتشفير والأدوات النصية.
- اختبارات يدوية للدخول وإنشاء الحساب على 360×640 و392×872، ودون تمرير.
- تحدي يومي محفوظ في SQLite، يُحتسب مرة واحدة لكل بطاقة في اليوم.

![لوحة الإعدادات](shots/settings-light-ar.png)

![القاموس بعد تسجيل الدخول](shots/home-desktop.png)

![الوضع الداكن بالواجهة الإنجليزية](shots/home-dark-en.png)

![تحدي اليوم على الهاتف](shots/challenge-mobile.png)

![نافذة إضافة كلمة جديدة](shots/add-term-category.png)

## التشغيل

### المتطلبات

- **Node.js 24 أو أحدث** — مطلوب لبناء Angular وCapacitor وتشغيل عارض الملفات المحلي.
- متصفح حديث يدعم WebAssembly وIndexedDB وWeb Crypto.

### التطوير

```bash
npm install
npm run dev
```

ثم افتح <http://localhost:4200>.

### الاستخدام اليومي (بدون إنترنت)

```bash
npm run build
npm start
```

ثم افتح <http://127.0.0.1:4300>. لا يحتاج هذا الأمر اتصالًا بالإنترنت.
أو بأمر واحد:

```bash
npm run preview
```

### الحساب التجريبي

```text
البريد الإلكتروني: demo@mojami.app
كلمة المرور:       demo1234
```

يظهر زر «دخول الحساب التجريبي» في صفحة الدخول. الحساب الجديد يبدأ بقاموس فارغ.

### الأوامر

| الأمر                           | الوظيفة                                 |
| ------------------------------- | --------------------------------------- |
| `npm run dev`                   | خادم تطوير Angular على المنفذ 4200      |
| `npm run build`                 | بناء ملفات ثابتة في `dist/`             |
| `npm start`                     | تقديم الملفات المبنية محليًا على 4300    |
| `npm run preview`               | بناء ثم تشغيل العارض المحلي             |
| `npm run test:ui`               | اختبارات Angular والتشفير والنصوص       |
| `npm run android:sync`          | بناء الواجهة ومزامنتها مع مشروع أندرويد |
| `npm run android:build`         | بناء ملف APK تجريبي                     |
| `npm run android:build:release` | بناء APK release موقّع                   |
| `npm run android:install`       | تثبيت APK على الهاتف الموصول بـ ADB     |

### إعادة تعيين البيانات المحلية

امسح بيانات الموقع من المتصفح:

1. افتح أدوات المطور (DevTools).
2. Application → Storage.
3. «Clear site data» للموقع `http://127.0.0.1:4300`.

سيُعاد إنشاء قاعدة SQLite والحساب التجريبي عند التحميل التالي.

## المظهر واللغة

- الإعدادات متاحة من زر الترس في صفحة الدخول وفي الشريط العلوي بعد الدخول.
- **الوضع الداكن** يغيّر ألوان الواجهة كلها فورًا ويُحفظ في `localStorage`.
- **اللغة** تتبدّل بين العربية (RTL) والإنجليزية والفرنسية (LTR) دون إعادة تحميل،
  وتُحفظ أيضًا؛ وتتغير الأرقام والتواريخ حسب اللغة.
- صفحة الدخول مصممة لتظهر كاملة داخل الشاشة دون تمرير على الهاتف، بما فيها وضع إنشاء الحساب.
- **حجم الخط** يُطبّق فورًا ويُحفظ، ويشمل كل الواجهة دون كسر التجاوب.
- **هدف اليوم** يغيّر تحدي المراجعة فورًا (1/3/5).
- صفحة الدخول تحسب مساحة شريط الحالة داخل الصفحة نفسها (`auth-route`) لتفادي تمرير إضافي.
- نصوص الواجهة في `src/app/core/i18n/translations.ts`، والتحكم في التنسيق
  والاتجاه في `src/app/core/services/settings.service.ts`.
- الكلمات والمعاني التي يضيفها المستخدم تبقى كما هي ولا تُترجم تلقائيًا.

## المصادقة المحلية

- الحساب يُنشأ داخل SQLite المحلية.
- كلمة المرور تُشتق عبر PBKDF2-SHA-256 باستخدام Web Crypto، ويُخزَّن الملح
  والنتيجة فقط.
- عند نجاح الدخول يُنشأ رمز جلسة عشوائي (32 بايت)، ويُخزَّن في `localStorage`،
  بينما تُخزَّن تجزئة SHA-256 للرمز في جدول `sessions` داخل SQLite.
- الجلسة صالحة 30 يومًا، وتُحذف عند تسجيل الخروج.
- العزل بين الحسابات منطقي داخل التطبيق، لكن **تسجيل الدخول ليس تشفيرًا**:
  من يملك وصولًا كاملًا إلى ملف المتصفح أو DevTools يمكنه الاطلاع على قاعدة
  IndexedDB. للحماية من مستخدمي الجهاز الآخرين استخدم حساب نظام تشغيل منفصل
  أو تشفير القرص.
- الحفظ أحادي الاتجاه من البطاقات: الكلمة المحفوظة تبقى محفوظة. يمكن تغيير حالتها
  فقط بشكل صريح من نافذة تعديل الكلمة.

## تطبيق أندرويد

المشروع مغلّف بـ **Capacitor**. تطبيق الهاتف يحمّل ملفات Angular داخليًا، ولا يحتاج
إنترنت، ويستخدم نفس SQLite/WASM وIndexedDB داخل WebView.

- معرّف التطبيق: `app.mojami.dictionary`
- المشروع الأصلي: `android/`
- الأيقونة وشاشة البداية مولّدتان من `assets/logo.png` بألوان الهوية.
- شريط الحالة داكن بهوية معجمي عبر `@capacitor/status-bar`.

بناء وتثبيت:

```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```

ثم:

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

### نسخة التوقيع

النسخة الجاهزة للمشاركة موقّعة بمفتاح release:

```text
release/mojami-release.apk
```

تفاصيل المفتاح وطريقة البناء موجودة في [SIGNING.md](SIGNING.md).
لا تشارك ملفات المفتاح; شارك APK فقط.

> التوقيع مختلف عن نسخة debug، لذلك تثبيت النسخة الموقّعة فوق نسخة debug حالية
> يتطلب إزالة القديمة أولًا، وحذف بياناتها المحلية.

في هذا الجهاز تم تثبيت النسخة على هاتف Redmi عبر **Wireless debugging**، وملف APK
الجاهز للتجربة محفوظ في `release/mojami-debug.apk`، والنسخة الموقّعة للمشاركة في
`release/mojami-release.apk`. التثبيت فوق نسخة debug من نفس المفتاح
(`install -r`) يحافظ على بيانات التطبيق، أما الانتقال من debug إلى release الموقّع
فيحتاج إزالة النسخة القديمة.

> ملف APK للتجربة هو نسخة **debug**، وملف `release/mojami-release.apk` هو النسخة
> **release الموقّعة** القابلة للمشاركة. للنشر على Google Play تحتاج أيضًا AAB
> موقّعة بمفتاح خاص.

## قاعدة البيانات والتخزين

- SQLite يُشغَّل داخل الصفحة بواسطة `sql.js` وملف `sql-wasm-browser.wasm`.
- بعد كل كتابة تُصدَّر قاعدة البيانات كبايتات وتُحفظ في IndexedDB:
  - قاعدة IndexedDB: `mojami-local`
  - المخزن: `files`
  - المفتاح: `dictionary.sqlite`
- عند إقلاع التطبيق تُقرأ البايتات ويُفتح ملف SQLite من جديد، فتعود الحسابات
  والقاموس كما كانت.
- `PRAGMA foreign_keys = ON` وعلاقات `ON DELETE CASCADE` مفعّلة.
- التطبيق يطلب من المتصفح `navigator.storage.persist()` للتقليل من خطر إخلاء
  التخزين تلقائيًا.
- استخدم تبويبًا واحدًا للتطبيق في كل مرة؛ كل تبويب يفتح نسخة SQLite في الذاكرة،
  وفتح عدة تبويبات قد يجعل آخر حفظ يطغى على حفظ تبويب آخر.

### مخطط SQL

```sql
CREATE TABLE users (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  name                 TEXT    NOT NULL,
  email                TEXT    NOT NULL COLLATE NOCASE UNIQUE,
  password_hash        TEXT    NOT NULL,
  password_salt        TEXT    NOT NULL,
  password_iterations  INTEGER NOT NULL DEFAULT 150000,
  created_at           TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE sessions (
  token_hash  TEXT    PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  expires_at  TEXT    NOT NULL
);

CREATE TABLE entries (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  term        TEXT    NOT NULL CHECK (length(trim(term)) > 0),
  meaning     TEXT    NOT NULL CHECK (length(trim(meaning)) > 0),
  example     TEXT    NOT NULL DEFAULT '',
  category    TEXT    NOT NULL DEFAULT 'أخرى',
  status      TEXT    NOT NULL DEFAULT 'review'
                      CHECK (status IN ('review', 'saved')),
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX idx_entries_user_status   ON entries(user_id, status);
CREATE INDEX idx_entries_user_category ON entries(user_id, category);
CREATE INDEX idx_entries_user_created  ON entries(user_id, created_at DESC);

CREATE TABLE review_events (
  user_id     INTEGER NOT NULL,
  entry_id    INTEGER NOT NULL,
  day         TEXT    NOT NULL,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (user_id, entry_id, day)
);
```

## بنية المشروع

```text
personal-dictionary/
├── src/app/
│   ├── core/
│   │   ├── config/auth.config.ts             # الحساب التجريبي ومدة الجلسة
│   │   ├── data/seed-data.ts                 # بيانات الحساب التجريبي
│   │   ├── i18n/translations.ts              # نصوص العربية والإنجليزية والفرنسية
│   │   ├── guards/auth.guard.ts              # حماية /app و/login
│   │   ├── models/                           # User وDictionaryEntry
│   │   ├── services/
│   │   │   ├── local-database.service.ts     # SQLite/WASM + IndexedDB
│   │   │   ├── auth.service.ts               # تسجيل محلي وجلسات
│   │   │   ├── auth.store.ts                 # حالة المستخدم
│   │   │   ├── dictionary.service.ts         # CRUD داخل SQLite
│   │   │   ├── dictionary.store.ts           # حالة القاموس
│   │   │   ├── review-activity.service.ts    # تسجيل المراجعات اليومية
│   │   │   ├── activity.store.ts             # تحدي اليوم وسلسلة الأيام
│   │   │   └── settings.service.ts           # المظهر واللغة والتنسيق
│   │   └── utils/
│   │       ├── password.ts                   # PBKDF2 + رموز الجلسات
│   │       ├── local-db-storage.ts           # IndexedDB
│   │       ├── text.ts                       # البحث والتنسيق
│   │       └── error.ts
│   ├── features/
│   │   ├── auth/login-page.component.*       # الدخول وإنشاء الحساب
│   │   └── dictionary/                       # الصفحة والبطاقات والنموذج
│   │       └── components/daily-challenge/   # تحدي المراجعة اليومي
│   ├── shared/components/
│   │   ├── confirm-dialog/                   # نافذة التأكيد
│   │   └── settings-panel/                   # المظهر والخط واللغة والهدف
│   ├── app.routes.ts                         # /login و/app
│   └── app.config.ts                         # تهيئة SQLite قبل الإقلاع
├── scripts/serve-local.mjs                   # عارض ملفات محلي فقط
├── android/                                  # مشروع Capacitor أندرويد
├── assets/logo.png                           # مصدر الأيقونة
├── release/mojami-debug.apk                  # نسخة APK تجريبية
├── release/mojami-release.apk                # نسخة APK موقّعة للاستخدام
├── SIGNING.md                                # تفاصيل المفتاح والتوقيع
├── public/
│   ├── fonts/                                # خطوط عربية محلية
│   └── favicon.png
├── legacy-backup/                            # نسخة قاعدة الإصدار القديم
└── angular.json                              # يضم WASM إلى البناء
```

## إضافة ميزات لاحقًا

### مثال: إضافة حقل «النطق»

1. **المخطط:** أضف `pronunciation TEXT NOT NULL DEFAULT ''` إلى جدول `entries`
   في `local-database.service.ts` (وللقواعد الموجودة أضف ترحيلًا عبر
   `PRAGMA table_info` ثم `ALTER TABLE`).
2. **النموذج:** أضف `pronunciation` إلى `DictionaryEntry` و`EntryInput`.
3. **المستودع:** أضفه إلى استعلامات `dictionary.service.ts`.
4. **الواجهة:** أضف حقلًا في Reactive Form وبطاقة الكلمة والبطاقة العشوائية.
5. **البحث:** أضفه إلى `filteredEntries` في صفحة القاموس.

### أفكار أخرى

- **نسخة احتياطية:** زر يصدّر `LocalDatabaseService.exportBytes()` كملف `.sqlite`،
  مع استيراد لاحق.
- **وسوم متعددة:** جدول `tags` وجدول ربط `entry_tags`.
- **مراجعة متباعدة:** جدول `reviews` وحساب الفترات حسب الإجابات.
- **PWA:** Service Worker لتشغيل الملفات الثابتة دون فتح العارض المحلي.
- **تشفير قاعدة البيانات:** تشفير IndexedDB بمفتاح مشتق من كلمة مرور المستخدم.

## الاختبارات

```bash
npm run test:ui   # 9 اختبارات: النصوص، PBKDF2، رموز الجلسات، الأخطاء
npm run build     # التحقق من بناء الإنتاج
```

تم اختبار التطبيق يدويًا في المتصفح أيضًا: إنشاء حساب، عزل البيانات بين حسابين،
حفظها بعد إعادة التحميل، وإضافة كلمات/تسجيل خروج ودخول **بعد قطع الشبكة**.
كما تم بناء APK تجريبي وتثبيته وتشغيله على هاتف Redmi يعمل بنظام Android 11،
وبناء APK release موقّع جاهز للمشاركة.
وتم اختبار الوضع المحلي بعد قطع الإنترنت، وعدم وجود تمرير أفقي على 360/392/430px،
وتحدي اليوم (3 بطاقات) وحفظ الحالة بعد إعادة التحميل.

## ملاحظات

- لا تحذف بيانات الموقع من المتصفح إلا بعد التأكد من رغبتك في إعادة كل شيء.
- البيانات محلية لهذا المتصفح؛ نقلها إلى جهاز آخر يحتاج تصدير/استيراد.
- قاعدة الإصدار القديم (خادم Node) محفوظة في
  `legacy-backup/dictionary-server-version.sqlite` ولا تُستخدم تلقائيًا.
- الخطوط محلية وتخضع لرخصة SIL Open Font License، ورخصها مرفقة في `public/fonts`.
- لقطات إضافية: [واجهة الهاتف](shots/login-mobile.png)،
  [قائمة الحساب](shots/account-menu.png)، [الواجهة الفرنسية](shots/home-light-fr.png)،
  [الإعدادات الداكنة](shots/settings-dark-en.png).
