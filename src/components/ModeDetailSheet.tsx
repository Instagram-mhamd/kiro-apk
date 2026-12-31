import {Check, Copy, ShieldCheck, Lightbulb, X} from 'lucide-react';
import {GameMode, JAVA_PORT, SERVER_HOST} from '../data/modes';
import {ResilientImage} from './ResilientImage';

interface ModeDetailSheetProps {
  mode: GameMode | null;
  copied: boolean;
  onCopyIp: () => void;
  onClose: () => void;
}

export function ModeDetailSheet({mode, copied, onCopyIp, onClose}: ModeDetailSheetProps) {
  if (!mode) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mode-sheet-title"
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#11141C] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-white/20 sm:hidden" aria-hidden="true" />

        <div className="relative h-52 w-full shrink-0 sm:h-64">
          <ResilientImage
            src={mode.image}
            alt={`طور ${mode.nameAr} - ${mode.nameEn}`}
            className="h-full w-full object-cover"
            fallbackLabel={mode.nameEn}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#11141C] via-[#11141C]/40 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="absolute top-4 left-4 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-black/80"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute right-5 bottom-4 left-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#E5E7EB]">
              <span dir="ltr" className="font-mono text-[#F5C542]">
                {mode.nameEn}
              </span>
              <span aria-hidden="true">·</span>
              <span>{mode.style}</span>
              <span aria-hidden="true">·</span>
              <span>الصعوبة: {mode.difficulty}</span>
            </div>
            <h2 id="mode-sheet-title" className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
              {mode.nameAr}
            </h2>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          <p className="text-[15px] leading-7 text-[#D1D5DB]">{mode.description}</p>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#F4F5F7]">
                <ShieldCheck className="h-4 w-4 text-[#F5C542]" />
                <span>قوانين الطور</span>
              </div>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#D1D5DB]">
                {mode.rules.map((rule) => (
                  <li key={rule} className="border-b border-white/[0.06] pb-2 last:border-b-0">
                    {rule}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#F4F5F7]">
                <Lightbulb className="h-4 w-4 text-[#F5C542]" />
                <span>نصائح البداية</span>
              </div>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#D1D5DB]">
                {mode.tips.map((tip) => (
                  <li key={tip} className="border-b border-white/[0.06] pb-2 last:border-b-0">
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-white/[0.08] bg-[#0D1017] p-4 pb-safe sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-right">
              <div className="text-xs text-[#9CA3AF]">عنوان الدخول إلى السيرفر</div>
              <div dir="ltr" className="font-mono text-sm font-semibold text-white tabular-nums">
                {SERVER_HOST}
                <span className="text-[#9CA3AF]">:{JAVA_PORT}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onCopyIp}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#F5C542] px-6 py-2.5 text-sm font-bold text-[#090A0F] transition-colors hover:bg-[#FFDA6B] active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'تم نسخ العنوان' : 'نسخ IP للدخول'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
