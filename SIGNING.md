# توقيع تطبيق «معجمي»

## الملفات المهمة

- المفتاح: `android/keystore/mojami-release.jks`
- كلمات المرور والإعدادات: `android/keystore.properties`
- الاسم المستعار: `mojami`
- شهادة التوقيع (SHA-256):
  `715cbb076f92948a75218a0054f9e1089b6889ec0a346251195c39ce72f91bcb`

> **مهم جدًا:** احتفظ بنسخة احتياطية من `mojami-release.jks` و`keystore.properties`.
> إذا ضاع المفتاح، لن تستطيع إصدار تحديثات لنفس التطبيق فوق النسخة المنشورة.
> لا تشارك هذين الملفين مع الناس؛ شارك فقط ملف APK.

## البناء

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleRelease
```

الملف الناتج:

```text
android/app/build/outputs/apk/release/app-release.apk
```

## التثبيت

- على هاتف جديد: ثبّت `معجمي-موقّع.apk` مباشرة.
- على هاتف فيه النسخة **debug** القديمة: يجب إزالة القديمة أولًا لأن التوقيع مختلف.
  هذا سيحذف بيانات التطبيق المحلية على ذلك الهاتف.
- النسخة الحالية:
  - الحزمة: `app.mojami.dictionary`
  - الإصدار: `1.1` (versionCode 2)
  - موقّعة بمخطط APK Signature Scheme v2.
