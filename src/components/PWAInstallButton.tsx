import {useState} from 'react';
import {Download, Share, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({compact = false}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#F5C542] px-4 py-2 text-sm font-bold text-[#090A0F] transition-colors hover:bg-[#FFDA6B] whitespace-nowrap shrink-0 ${
          compact ? 'px-3 text-xs' : 'w-full sm:w-auto'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{compact ? 'تثبيت' : 'تثبيت التطبيق على جهازك'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#171B26] px-4 py-2 text-sm font-semibold text-[#F4F5F7] transition-colors hover:bg-[#1F2433] whitespace-nowrap shrink-0 ${
            compact ? 'px-3 text-xs' : 'w-full sm:w-auto'
          }`}
        >
          <Share className="h-4 w-4 shrink-0 text-[#F5C542]" />
          <span>{compact ? 'إضافة للشاشة' : 'تثبيت على iPhone / iPad'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#11141C] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#F4F5F7]">تثبيت Kiro SMP</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-[#9CA3AF] hover:bg-white/5 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#D1D5DB]">
                <li>1. اضغط على زر المشاركة في شريط Safari.</li>
                <li>2. انزل للأسفل واختر «إضافة إلى الشاشة الرئيسية».</li>
                <li>3. اضغط «إضافة» ليظهر التطبيق بشعار Kiro SMP.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 min-h-[44px] w-full rounded-xl bg-[#F5C542] py-2.5 text-sm font-bold text-[#090A0F] hover:bg-[#FFDA6B]"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
