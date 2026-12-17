# بناء APK
المتطلبات: Node 18+ و JDK 17 و Android Studio (SDK 34).

1. فك الضغط وافتح الطرفية داخل المجلد.
2. `npm install`
3. `npx cap add android`
4. `npm run prep`  (ينسخ المكتبات والـ Manifest ثم يزامن)
5. `cd android` ثم `./gradlew assembleDebug`  (ويندوز: `gradlew.bat assembleDebug`)
6. الملف: `android/app/build/outputs/apk/debug/app-debug.apk`

بعد أي تعديل في www: `npm run prep` ثم أعد البناء.

## فحص على الهاتف
- الكاميرا: السماح، الرفض، الخروج للخلفية والعودة.
- الزوم والثبات واللمس كما في المتصفح.
- إضافة صورة و PDF ثم إغلاق التطبيق وفتحه؛ عرض الداتا شيت.
- قراءة الأرجل من PDF مصوّر (OCR) في وضع الطيران.
- تصدير .mg واستيراده، اللقطة، نسخة التدريب ZIP.
- الصوت: عربي وإنجليزي.
