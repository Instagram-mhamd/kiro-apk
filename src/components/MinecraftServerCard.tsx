import {ReactNode} from 'react';
import {Check, Copy, Loader2, RefreshCw} from 'lucide-react';
import {KIRO_LOGO_URL, SERVER_HOST} from '../data/modes';
import {ServerEdition, ServerStatusData} from '../services/mcApi';

const MC_COLORS: Record<string, string> = {
  '0': '#000000',
  '1': '#0000AA',
  '2': '#00AA00',
  '3': '#00AAAA',
  '4': '#AA0000',
  '5': '#AA00AA',
  '6': '#FFAA00',
  '7': '#AAAAAA',
  '8': '#555555',
  '9': '#5555FF',
  a: '#55FF55',
  b: '#55FFFF',
  c: '#FF5555',
  d: '#FF55FF',
  e: '#FFFF55',
  f: '#FFFFFF',
};

interface SegmentStyle {
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
}

function renderMinecraftFormattedLine(rawLine: string, keyPrefix: string): ReactNode[] {
  const segments: {text: string; style: SegmentStyle}[] = [];
  let style: SegmentStyle = {
    color: '#AAAAAA',
    bold: false,
    italic: false,
    underline: false,
    strike: false,
  };

  let buffer = '';
  let i = 0;

  const flush = () => {
    if (buffer.length > 0) {
      segments.push({text: buffer, style: {...style}});
      buffer = '';
    }
  };

  while (i < rawLine.length) {
    const ch = rawLine[i];
    if ((ch === '§' || ch === '\u00A7') && i + 1 < rawLine.length) {
      const code = rawLine[i + 1].toLowerCase();
      if (code === 'x' && i + 13 < rawLine.length) {
        // Legacy hex sequence §x§r§r§g§g§b§b
        let hex = '#';
        let valid = true;
        for (let h = 0; h < 6; h++) {
          const marker = rawLine[i + 2 + h * 2];
          const digit = rawLine[i + 3 + h * 2];
          if ((marker === '§' || marker === '\u00A7') && /[0-9a-fA-F]/.test(digit)) {
            hex += digit;
          } else {
            valid = false;
            break;
          }
        }
        if (valid) {
          flush();
          style = {color: hex, bold: false, italic: false, underline: false, strike: false};
          i += 14;
          continue;
        }
      }

      if (MC_COLORS[code]) {
        flush();
        style = {color: MC_COLORS[code], bold: false, italic: false, underline: false, strike: false};
        i += 2;
        continue;
      }

      if (code === 'l') {
        flush();
        style = {...style, bold: true};
        i += 2;
        continue;
      }
      if (code === 'o') {
        flush();
        style = {...style, italic: true};
        i += 2;
        continue;
      }
      if (code === 'n') {
        flush();
        style = {...style, underline: true};
        i += 2;
        continue;
      }
      if (code === 'm') {
        flush();
        style = {...style, strike: true};
        i += 2;
        continue;
      }
      if (code === 'r') {
        flush();
        style = {color: '#AAAAAA', bold: false, italic: false, underline: false, strike: false};
        i += 2;
        continue;
      }
      if (code === 'k') {
        // Skip obfuscated code cleanly
        i += 2;
        continue;
      }
    }

    buffer += ch;
    i += 1;
  }
  flush();

  return segments.map((seg, idx) => {
    const hasArabic = /[\u0600-\u06FF]/.test(seg.text);
    const deco = [
      seg.style.underline ? 'underline' : '',
      seg.style.strike ? 'line-through' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <span
        key={`${keyPrefix}-${idx}`}
        style={{
          color: seg.style.color,
          textShadow: '2px 2px 0px rgba(0, 0, 0, 0.72)',
          fontFamily: hasArabic ? '"Cairo", sans-serif' : '"Silkscreen", "JetBrains Mono", monospace',
          fontWeight: seg.style.bold ? 700 : 400,
          fontStyle: seg.style.italic ? 'italic' : 'normal',
          textDecoration: deco || undefined,
          letterSpacing: hasArabic ? '0px' : '0.01em',
        }}
        className={hasArabic ? 'text-[15px] leading-tight sm:text-[17px]' : 'text-[13px] leading-tight sm:text-[15px]'}
      >
        {seg.text}
      </span>
    );
  });
}

function MinecraftPingBars({online, latencyMs, loading}: {online: boolean; latencyMs: number; loading: boolean}) {
  if (loading) {
    return (
      <div className="flex h-4 w-5 items-end justify-between" title="جاري فحص الاتصال...">
        {[1, 2, 3, 4, 5].map((bar) => (
          <span
            key={bar}
            className="w-[3px] animate-pulse bg-[#777777]"
            style={{height: `${bar * 3 + 1}px`}}
          />
        ))}
      </div>
    );
  }

  if (!online) {
    return (
      <svg
        width="20"
        height="16"
        viewBox="0 0 20 16"
        className="shrink-0"
        aria-label="غير متصل"
        role="img"
      >
        <rect x="0" y="13" width="3" height="3" fill="#3C3C3C" />
        <rect x="4" y="10" width="3" height="6" fill="#3C3C3C" />
        <rect x="8" y="7" width="3" height="9" fill="#3C3C3C" />
        <rect x="12" y="4" width="3" height="12" fill="#3C3C3C" />
        <rect x="16" y="1" width="3" height="15" fill="#3C3C3C" />
        <path d="M5 3L15 13M15 3L5 13" stroke="#FF3B30" strokeWidth="2.4" strokeLinecap="square" />
      </svg>
    );
  }

  const activeBars =
    latencyMs <= 180 ? 5 : latencyMs <= 350 ? 4 : latencyMs <= 600 ? 3 : latencyMs <= 1000 ? 2 : 1;
  const barColor =
    activeBars >= 4 ? '#00FF00' : activeBars === 3 ? '#B4FF00' : activeBars === 2 ? '#FFAA00' : '#FF5555';

  return (
    <div
      className="flex h-4 w-5 shrink-0 items-end justify-between"
      title={`متصل · زمن الاستجابة ${latencyMs}ms`}
      aria-label={`قوة الإشارة ${activeBars} من 5`}
    >
      {[1, 2, 3, 4, 5].map((bar) => (
        <span
          key={bar}
          style={{
            height: `${bar * 3 + 1}px`,
            width: '3px',
            backgroundColor: bar <= activeBars ? barColor : '#3C3C3C',
            boxShadow: '1px 1px 0px rgba(0,0,0,0.85)',
          }}
        />
      ))}
    </div>
  );
}

interface MinecraftServerCardProps {
  status: ServerStatusData | null;
  edition: ServerEdition;
  port: number;
  loading: boolean;
  refreshing: boolean;
  copied: boolean;
  autoRefresh: boolean;
  onSwitchEdition: (edition: ServerEdition) => void;
  onRefresh: () => void;
  onCopyIp: () => void;
  onToggleAutoRefresh: (checked: boolean) => void;
}

export function MinecraftServerCard({
  status,
  edition,
  port,
  loading,
  refreshing,
  copied,
  autoRefresh,
  onSwitchEdition,
  onRefresh,
  onCopyIp,
  onToggleAutoRefresh,
}: MinecraftServerCardProps) {
  const iconSrc = status?.iconBase64 || KIRO_LOGO_URL;
  const rawLines = status?.motdRawLines?.length
    ? status.motdRawLines
    : status?.motdLines?.length
      ? status.motdLines
      : [];

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-[#3C3C3C] bg-[#0B0C0F]/95 shadow-[0_18px_50px_rgba(0,0,0,0.65)]">
      {/* Authentic Minecraft Multiplayer Server List Row (always LTR like the game client) */}
      <button
        type="button"
        dir="ltr"
        onClick={onCopyIp}
        title="اضغط لنسخ عنوان السيرفر"
        className="group relative flex w-full items-stretch gap-3.5 bg-[#121316]/95 p-3 text-left transition-colors hover:bg-[#191B20] sm:gap-4 sm:p-4"
        style={{
          backgroundImage:
            'radial-gradient(circle at 12px 12px, rgba(255,255,255,0.035) 1px, transparent 0), radial-gradient(circle at 0 0, rgba(255,255,255,0.025) 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      >
        {/* Left 64x64 server icon with authentic hover play triangle */}
        <div className="relative h-16 w-16 shrink-0 self-center overflow-hidden border-2 border-[#2A2C33] bg-[#050608] sm:h-[72px] sm:w-[72px]">
          <img
            src={iconSrc}
            alt="أيقونة سيرفر Kiro SMP"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
            <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
              <polygon
                points="6,3 20,12 6,21"
                fill="#FFFFFF"
                stroke="#000000"
                strokeWidth="2"
                strokeLinejoin="miter"
              />
            </svg>
          </div>
        </div>

        {/* Center/Right: Header line + Live Colored MOTD lines */}
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-1">
          {/* Row 1: Server Title (left) + Player count & Ping bars (right) */}
          <div className="flex items-center justify-between gap-2">
            <span
              className="truncate text-sm font-bold text-white sm:text-base"
              style={{
                fontFamily: '"Silkscreen", "JetBrains Mono", monospace',
                textShadow: '2px 2px 0px rgba(0, 0, 0, 0.78)',
              }}
            >
              Kiro SMP
            </span>

            <div className="flex shrink-0 items-center gap-2">
              <span
                className="text-xs tabular-nums sm:text-sm"
                style={{
                  fontFamily: '"Silkscreen", "JetBrains Mono", monospace',
                  textShadow: '2px 2px 0px rgba(0, 0, 0, 0.78)',
                }}
              >
                {loading && !status ? (
                  <span className="text-[#888888]">...</span>
                ) : status?.online ? (
                  <>
                    <span className="text-[#AAAAAA]">{status.playersOnline}</span>
                    <span className="text-[#555555]">/</span>
                    <span className="text-[#AAAAAA]">{status.playersMax}</span>
                  </>
                ) : (
                  <span className="text-[#FF5555]">Offline</span>
                )}
              </span>
              <MinecraftPingBars
                online={Boolean(status?.online)}
                latencyMs={status?.latencyMs ?? 0}
                loading={loading && !status}
              />
            </div>
          </div>

          {/* Row 2 & 3: Real Live Formatted MOTD straight from server API */}
          <div className="space-y-0.5 break-words">
            {loading && !status ? (
              <div className="flex items-center gap-2 py-1 text-xs text-[#9CA3AF]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#F5C542]" />
                <span dir="rtl">جاري جلب بيانات السيرفر الحية...</span>
              </div>
            ) : rawLines.length > 0 ? (
              rawLines.slice(0, 2).map((line, lineIdx) => (
                <div
                  key={lineIdx}
                  dir={/[\u0600-\u06FF]/.test(line) ? 'rtl' : 'ltr'}
                  className={`leading-snug ${/[\u0600-\u06FF]/.test(line) ? 'text-right sm:text-left' : 'text-left'}`}
                >
                  {renderMinecraftFormattedLine(line, `motd-${lineIdx}`)}
                </div>
              ))
            ) : (
              <div
                dir="rtl"
                className="text-right text-xs font-semibold text-[#9CA3AF]"
              >
                {status?.online
                  ? 'السيرفر متصل الآن عبر ' + SERVER_HOST
                  : 'تعذر جلب رسالة السيرفر حالياً — اضغط تحديث للمحاولة مرة أخرى.'}
              </div>
            )}
          </div>
        </div>
      </button>

      {/* Clean integrated control footer below the authentic server list row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0B0D13] px-3.5 py-2.5 sm:px-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-[#171B26] p-0.5">
            <button
              type="button"
              onClick={() => onSwitchEdition('java')}
              className={`min-h-[34px] rounded-md px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                edition === 'java'
                  ? 'bg-[#F5C542] text-[#090A0F]'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              Java
            </button>
            <button
              type="button"
              onClick={() => onSwitchEdition('bedrock')}
              className={`min-h-[34px] rounded-md px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                edition === 'bedrock'
                  ? 'bg-[#F5C542] text-[#090A0F]'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              Bedrock
            </button>
          </div>

          <span dir="ltr" className="font-mono text-xs text-[#9CA3AF] tabular-nums">
            {SERVER_HOST}:{port}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label className="hidden cursor-pointer items-center gap-2 px-2 text-xs text-[#9CA3AF] sm:flex">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => onToggleAutoRefresh(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#F5C542]"
            />
            <span>تحديث تلقائي</span>
          </label>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#171B26] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1F2433] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-[#F5C542]' : ''}`} />
            <span>تحديث</span>
          </button>

          <button
            type="button"
            onClick={onCopyIp}
            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-[#F5C542] px-3.5 text-xs font-bold text-[#090A0F] transition-colors hover:bg-[#FFDA6B] active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'تم النسخ' : 'نسخ IP'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
