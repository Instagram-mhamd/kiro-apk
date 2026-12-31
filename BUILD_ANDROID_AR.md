# دليل بناء تطبيق Kiro SMP للأندرويد عبر GitHub

هذا المشروع جاهز تماماً لبناء ملف **APK** لتطبيق سيرفر ماين كرافت **Kiro SMP** (`kirosmp.mcsh.gg`) مباشرة عبر **GitHub Actions** دون الحاجة لتثبيت Android Studio على جهازك.

## المجلدات الأساسية المجهزة
- `.github/workflows/build-android.yml` — ملف البناء التلقائي على GitHub Actions.
- `capacitor.config.json` — إعدادات حزمة الأندرويد (`gg.mcsh.kirosmp`).
- `android/app/src/main/res/` — جميع أيقونات التطبيق المعدّلة عالية الدقة من شعار Kiro SMP وشاشة البداية `splash.png`.
- `android/app/src/main/AndroidManifest.xml` — الصلاحيات ودعم اللغة العربية (RTL).

## خطوات استخراج ملف APK
1. ارفع جميع ملفات المشروع إلى مستودع جديد على **GitHub** (تأكد من رفع مجلدي `.github` و `android`).
2. ادخل إلى صفحة المستودع على GitHub ثم افتح تبويب **Actions**.
3. ستجد مهمة باسم **Build Kiro SMP Android APK** تعمل تلقائياً (أو اضغط **Run workflow** لتشغيلها يدوياً).
4. بعد انتهاء البناء، اضغط على اسم العملية ثم انزل إلى قسم **Artifacts**.
5. حمّل الملف **KiroSMP-Android-APK**، وفك الضغط لتحصل على `app-debug.apk` الجاهز للتثبيت على هاتفك الأندرويد.

## حالة السيرفر المباشرة المجانية
يستخدم التطبيق منصتين مجانيتين بالكامل بدون أي مفاتيح API:
- `api.mcsrvstat.us` (المصدر الرئيسي لحالة Java و Bedrock)
- `api.mcstatus.io` (مصدر احتياطي تلقائي)
- `mc-heads.net` و `api.ashcon.app` (لعرض صور اللاعبين والبحث عن السكن وUUID مباشرة من الإنترنت)
