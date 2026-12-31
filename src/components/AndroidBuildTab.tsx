import {useState} from 'react';
import {Check, Copy, FolderGit2, Smartphone, Terminal} from 'lucide-react';
import {KIRO_LOGO_URL} from '../data/modes';
import {PWAInstallButton} from './PWAInstallButton';
import {ResilientImage} from './ResilientImage';

const WORKFLOW_SNIPPET = `name: Build Kiro SMP Android APK
on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21
      - run: |
          echo "ANDROID_HOME=\${ANDROID_HOME:-/usr/local/lib/android/sdk}" >> \$GITHUB_ENV
          echo "ANDROID_SDK_ROOT=\${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}" >> \$GITHUB_ENV
      - run: npm install --legacy-peer-deps && npm run build
      - run: npm install --legacy-peer-deps --no-save @capacitor/core@7 @capacitor/cli@7 @capacitor/android@7
      - run: npx cap add android && npx cap sync android
      - run: cd android && chmod +x gradlew && ./gradlew assembleDebug --no-daemon
      - uses: actions/upload-artifact@v4
        with:
          name: KiroSMP-Android-APK
          path: android/app/build/outputs/apk/debug/app-debug.apk`;

const PROJECT_FILES = [
  {path: '.github/workflows/build-android.yml', role: 'ملف بناء GitHub Actions لإنتاج ملف APK تلقائياً'},
  {path: 'capacitor.config.json', role: 'إعدادات ربط تطبيق الويب بحاوية Android الأصلية'},
  {path: 'android/app/src/main/java/gg/mcsh/kirosmp/MainActivity.java', role: 'النشاط الرئيسي للتطبيق بحزمة gg.mcsh.kirosmp'},
  {path: 'android/app/src/main/AndroidManifest.xml', role: 'صلاحيات الإنترنت ودعم اللغة العربية RTL'},
  {path: 'android/app/src/main/res/mipmap-*', role: 'أيقونات التطبيق بجميع المقاسات من شعار Kiro SMP'},
  {path: 'android/app/src/main/res/drawable/splash.png', role: 'شاشة البداية السوداء بشعار Kiro SMP الذهبي'},
  {path: 'BUILD_ANDROID_AR.md', role: 'دليل الرفع والبناء خطوة بخطوة باللغة العربية'},
];

export function AndroidBuildTab() {
  const [copiedWorkflow, setCopiedWorkflow] = useState(false);

  const handleCopyWorkflow = async () => {
    try {
      await navigator.clipboard.writeText(WORKFLOW_SNIPPET);
      setCopiedWorkflow(true);
      window.setTimeout(() => setCopiedWorkflow(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-8">
      {/* App identity & direct install */}
      <section className="rounded-3xl border border-white/[0.08] bg-[#11141C] p-5 sm:p-6">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-[26px] border border-[#F5C542]/30 bg-[#050608] shadow-xl">
            <ResilientImage
              src={KIRO_LOGO_URL}
              alt="أيقونة تطبيق Kiro SMP للأندرويد"
              className="h-full w-full object-cover"
              fallbackLabel="Kiro SMP"
            />
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
              <span dir="ltr" className="font-mono text-[#F5C542]">
                gg.mcsh.kirosmp
              </span>
              <span aria-hidden="true">·</span>
              <span>أيقونات HD جاهزة بجميع المقاسات</span>
              <span aria-hidden="true">·</span>
              <span>Android 7.0+</span>
            </div>
            <h2 className="text-2xl font-extrabold text-white">تطبيق Kiro SMP للأندرويد</h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[#D1D5DB]">
              المشروع مجهز بالكامل بمجلد <span dir="ltr" className="font-mono text-white">android/</span> وملف بناء GitHub Actions تلقائي.
              بمجرد رفع المشروع على GitHub ستحصل على ملف <span dir="ltr" className="font-mono text-white">app-debug.apk</span> جاهز للتثبيت.
            </p>
            <div className="pt-2">
              <PWAInstallButton />
            </div>
          </div>
        </div>
      </section>

      {/* Folder overview & steps */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-white/[0.08] bg-[#11141C] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-base font-bold text-white">
            <FolderGit2 className="h-5 w-5 text-[#F5C542]" />
            <span>مجلد البناء الجاهز لـ GitHub</span>
          </div>

          <div className="mt-4 divide-y divide-white/[0.06]">
            {PROJECT_FILES.map((item) => (
              <div key={item.path} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <span dir="ltr" className="font-mono text-xs font-medium text-[#F5C542]">
                  {item.path}
                </span>
                <span className="text-xs text-[#D1D5DB]">{item.role}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-white/[0.08] bg-[#11141C] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-base font-bold text-white">
            <Smartphone className="h-5 w-5 text-[#F5C542]" />
            <span>خطوات استخراج ملف APK من GitHub</span>
          </div>

          <ol className="mt-4 space-y-4 text-sm leading-relaxed text-[#D1D5DB]">
            <li className="border-b border-white/[0.06] pb-3">
              <strong className="text-white">01. ارفع المشروع إلى مستودع GitHub</strong>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                ارفع جميع الملفات مع مجلدي <span dir="ltr" className="font-mono">android</span> و <span dir="ltr" className="font-mono">.github</span> إلى الفرع الرئيسي.
              </p>
            </li>
            <li className="border-b border-white/[0.06] pb-3">
              <strong className="text-white">02. افتح تبويب Actions</strong>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                سيبدأ البناء تلقائياً، أو اضغط على Run workflow لتشغيله يدوياً في أي وقت.
              </p>
            </li>
            <li className="pb-1">
              <strong className="text-white">03. حمّل التطبيق وثبّته على هاتفك</strong>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                بعد انتهاء العملية بنجاح افتح الملف الناتج باسم <span dir="ltr" className="font-mono text-[#F5C542]">KiroSMP-Android-APK</span> وثبّته مباشرة.
              </p>
            </li>
          </ol>
        </section>
      </div>

      {/* Workflow snippet preview */}
      <section className="rounded-3xl border border-white/[0.08] bg-[#11141C] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-base font-bold text-white">
            <Terminal className="h-5 w-5 text-[#F5C542]" />
            <span dir="ltr" className="font-mono text-sm">
              .github/workflows/build-android.yml
            </span>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyWorkflow()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-[#171B26] px-4 py-2 text-xs font-semibold text-[#F4F5F7] transition-colors hover:bg-[#1F2433]"
          >
            {copiedWorkflow ? <Check className="h-4 w-4 text-[#F5C542]" /> : <Copy className="h-4 w-4" />}
            <span>{copiedWorkflow ? 'تم النسخ' : 'نسخ ملف البناء'}</span>
          </button>
        </div>

        <pre
          dir="ltr"
          className="mt-4 overflow-x-auto rounded-2xl border border-white/[0.06] bg-[#090A0F] p-4 text-left font-mono text-xs leading-6 text-[#D1D5DB]"
        >
          {WORKFLOW_SNIPPET}
        </pre>
      </section>
    </div>
  );
}
