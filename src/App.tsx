import {useState} from 'react';
import {
  Check,
  Compass,
  Copy,
  Home,
  Loader2,
  ServerCrash,
  Smartphone,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  BEDROCK_PORT,
  GAME_MODES,
  GameMode,
  JAVA_PORT,
  KIRO_LOGO_URL,
  SERVER_HOST,
} from './data/modes';
import {useOnlineStatus} from './hooks/usePWAInstall';
import {useServerStatus} from './hooks/useServerStatus';
import {AndroidBuildTab} from './components/AndroidBuildTab';
import {LiveHistoryChart} from './components/LiveHistoryChart';
import {MinecraftServerCard} from './components/MinecraftServerCard';
import {ModeDetailSheet} from './components/ModeDetailSheet';
import {PlayersTab} from './components/PlayersTab';
import {PWAInstallButton} from './components/PWAInstallButton';
import {ResilientImage} from './components/ResilientImage';

type TabId = 'home' | 'modes' | 'players' | 'android';

const NAV_ITEMS: {id: TabId; label: string; icon: typeof Home}[] = [
  {id: 'home', label: 'الرئيسية', icon: Home},
  {id: 'modes', label: 'الأطوار', icon: Compass},
  {id: 'players', label: 'اللاعبون', icon: Users},
  {id: 'android', label: 'الأندرويد', icon: Smartphone},
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null);
  const [copiedIp, setCopiedIp] = useState(false);

  const isNetworkOnline = useOnlineStatus();
  const {
    edition,
    switchEdition,
    status,
    loading,
    refreshing,
    error,
    autoRefresh,
    setAutoRefresh,
    history,
    refresh,
  } = useServerStatus('java');

  const activePort = status?.port ?? (edition === 'bedrock' ? BEDROCK_PORT : JAVA_PORT);

  const handleCopyIp = async () => {
    const value = edition === 'bedrock' ? `${SERVER_HOST}:${activePort}` : SERVER_HOST;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedIp(true);
      window.setTimeout(() => setCopiedIp(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = value;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopiedIp(true);
      window.setTimeout(() => setCopiedIp(false), 2000);
    }
  };

  const renderModesGrid = (limit?: number) => {
    const list = limit ? GAME_MODES.slice(0, limit) : GAME_MODES;
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((mode, idx) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => setSelectedMode(mode)}
            className={`group flex flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#11141C] text-right transition-colors hover:border-[#F5C542]/45 focus-visible:border-[#F5C542] ${
              idx === 0 && !limit ? 'sm:col-span-2 lg:col-span-2' : ''
            }`}
          >
            <div className="relative h-52 w-full overflow-hidden sm:h-56">
              <ResilientImage
                src={mode.image}
                alt={`صورة طور ${mode.nameAr} (${mode.nameEn})`}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                fallbackLabel={mode.nameEn}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#11141C] via-[#11141C]/25 to-transparent" />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                  <span dir="ltr" className="font-mono font-medium text-[#F5C542]">
                    {mode.nameEn}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{mode.style}</span>
                </div>
                <h3 className="mt-1.5 text-xl font-bold text-white">{mode.nameAr}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#D1D5DB]">
                  {mode.tagline}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs font-semibold text-[#9CA3AF]">
                <span>الصعوبة: {mode.difficulty}</span>
                <span className="text-[#F5C542] group-hover:text-[#FFDA6B]">استعراض التفاصيل</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-dvh bg-[#090A0F] text-[#F4F5F7]">
      {/* Desktop Top Bar (3-zone contract) / Mobile Compact Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#090A0F]/85 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:h-16 sm:px-6 lg:px-8">
          {/* Zone 1: Single brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Kiro SMP
          </button>

          {/* Zone 2: 4 concise single-line nav links (desktop) */}
          <nav className="hidden items-center gap-7 text-sm font-semibold text-[#9CA3AF] md:flex" aria-label="التنقل الرئيسي">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-[#F5C542]' : 'hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => void handleCopyIp()}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[#F5C542] px-4 py-2 text-xs font-bold text-[#090A0F] transition-colors hover:bg-[#FFDA6B] active:scale-[0.98] whitespace-nowrap shrink-0 sm:min-h-[44px] sm:text-sm"
          >
            {copiedIp ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
            <span>{copiedIp ? 'تم النسخ' : 'نسخ IP'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 md:pb-14 lg:px-8">
        {activeTab === 'home' && (
          <div className="space-y-8">
            {/* Hero Banner */}
            <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#11141C]">
              <div className="absolute inset-0">
                <ResilientImage
                  src="/src/assets/images/mode_smp_1798731893910.jpg"
                  alt="عالم سيرفر ماين كرافت Kiro SMP"
                  className="h-full w-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090A0F] via-[#090A0F]/80 to-[#090A0F]/45" />
                <div className="absolute inset-0 bg-gradient-to-l from-[#090A0F]/90 via-[#090A0F]/55 to-transparent" />
              </div>

              <div className="relative space-y-6 p-5 sm:p-8 lg:p-10">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#F5C542]/35 bg-[#050608] shadow-2xl sm:h-20 sm:w-20">
                      <ResilientImage
                        src={KIRO_LOGO_URL}
                        alt="شعار سيرفر Kiro SMP"
                        className="h-full w-full object-cover"
                        fallbackLabel="KIRO"
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#D1D5DB]">
                        <span dir="ltr" className="font-mono text-[#F5C542]">
                          {SERVER_HOST}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>سيرفر ماين كرافت عربي</span>
                      </div>
                      <h1 className="mt-1 text-2xl font-extrabold leading-tight text-white [text-wrap:balance] sm:text-4xl">
                        سيرفر Kiro SMP
                      </h1>
                    </div>
                  </div>

                  <PWAInstallButton compact />
                </div>

                {/* Exact live Minecraft Multiplayer Server List Card */}
                <MinecraftServerCard
                  status={status}
                  edition={edition}
                  port={activePort}
                  loading={loading}
                  refreshing={refreshing}
                  copied={copiedIp}
                  autoRefresh={autoRefresh}
                  onSwitchEdition={switchEdition}
                  onRefresh={() => void refresh()}
                  onCopyIp={() => void handleCopyIp()}
                  onToggleAutoRefresh={setAutoRefresh}
                />
              </div>
            </section>

            {error && (
              <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
                <ServerCrash className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <div className="flex-1">
                  <p>{error}</p>
                  {status && (
                    <p className="mt-1 text-xs text-amber-200/80">
                      يتم عرض آخر قراءة محفوظة من جهازك مؤقتاً.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* 4-column Live Telemetry Strip */}
            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/[0.08] bg-[#11141C] p-5">
                <div className="text-xs font-medium text-[#9CA3AF]">حالة السيرفر</div>
                <div className="mt-2 flex items-center gap-2 text-lg font-extrabold sm:text-xl">
                  {loading && !status ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin text-[#F5C542]" />
                      <span className="text-white">جاري الفحص</span>
                    </>
                  ) : status?.online ? (
                    <>
                      <Wifi className="h-5 w-5 text-emerald-400" />
                      <span className="text-emerald-400">متصل</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="h-5 w-5 text-red-400" />
                      <span className="text-red-400">غير متصل</span>
                    </>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#11141C] p-5">
                <div className="text-xs font-medium text-[#9CA3AF]">اللاعبون المتصلون</div>
                <div dir="ltr" className="mt-2 text-right font-mono text-2xl font-bold text-white tabular-nums">
                  {status?.online ? `${status.playersOnline}` : '0'}
                  <span className="text-sm font-normal text-[#9CA3AF]">
                    {status?.playersMax ? ` / ${status.playersMax}` : ''}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#11141C] p-5">
                <div className="text-xs font-medium text-[#9CA3AF]">الإصدار / المحرك</div>
                <div dir="ltr" className="mt-2 truncate text-right font-mono text-lg font-bold text-white tabular-nums">
                  {status?.version || (edition === 'bedrock' ? 'Bedrock' : 'Java')}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#11141C] p-5">
                <div className="text-xs font-medium text-[#9CA3AF]">زمن الاستجابة</div>
                <div dir="ltr" className="mt-2 text-right font-mono text-2xl font-bold text-[#F5C542] tabular-nums">
                  {status?.latencyMs ? `${status.latencyMs}ms` : '—'}
                </div>
              </div>
            </section>

            {/* Live check history */}
            <section className="rounded-3xl border border-white/[0.08] bg-[#11141C] p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-white">سجل قراءات السيرفر</h2>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    بيانات حقيقية محفوظة من الفحوصات المباشرة التي أجراها جهازك عبر {status?.sourceApi || 'mcstatus.io'}.
                  </p>
                </div>
                {status?.checkedAt && (
                  <span className="text-xs text-[#9CA3AF] tabular-nums">
                    آخر فحص:{' '}
                    {new Date(status.checkedAt).toLocaleTimeString('ar', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                )}
              </div>
              <LiveHistoryChart entries={history} />
            </section>

            {/* Game modes preview */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold text-white">أطوار اللعب في Kiro SMP</h2>
                  <p className="mt-1 text-sm text-[#9CA3AF]">
                    إس إم بي · هاردكور · لايف ستيل · موديد · دولز
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('modes')}
                  className="min-h-[44px] text-sm font-bold text-[#F5C542] hover:text-[#FFDA6B]"
                >
                  عرض جميع الأطوار
                </button>
              </div>
              {renderModesGrid()}
            </section>
          </div>
        )}

        {activeTab === 'modes' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-extrabold text-white">جميع أطوار اللعب</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9CA3AF]">
                اضغط على أي طور لاستعراض تفاصيله الكاملة، القوانين، ونصائح البداية داخل سيرفر Kiro SMP.
              </p>
            </div>
            {renderModesGrid()}
          </div>
        )}

        {activeTab === 'players' && (
          <PlayersTab status={status} loading={loading} onRefresh={() => void refresh()} />
        )}

        {activeTab === 'android' && <AndroidBuildTab />}
      </main>

      {/* Desktop footer */}
      <footer className="hidden border-t border-white/[0.06] py-8 md:block">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-[#9CA3AF] lg:px-8">
          <div>
            Kiro SMP · <span dir="ltr" className="font-mono text-[#D1D5DB]">{SERVER_HOST}</span>
          </div>
          <div>حالة السيرفر مجانية ومباشرة عبر mcstatus.io و mcsrvstat.us</div>
        </div>
      </footer>

      {/* Mobile Bottom Thumb-Zone Tab Bar (64px height, <=15% combined with 56px header) */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-white/[0.08] bg-[#090A0F]/92 backdrop-blur-md pb-safe md:hidden"
        aria-label="شريط التنقل السفلي"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({top: 0, behavior: 'smooth'});
                }}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[#F5C542]' : 'text-[#9CA3AF]'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
                <span className="text-[11px] font-semibold tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Offline Banner */}
      {!isNetworkOnline && (
        <div className="fixed bottom-20 left-4 z-50 rounded-xl border border-amber-400/30 bg-amber-500 px-3.5 py-2 text-xs font-bold text-[#090A0F] shadow-xl md:bottom-5">
          لا يوجد اتصال بالإنترنت — تُعرض البيانات المحفوظة
        </div>
      )}

      {/* Mode Detail Modal / Bottom Sheet */}
      <ModeDetailSheet
        mode={selectedMode}
        copied={copiedIp}
        onCopyIp={() => void handleCopyIp()}
        onClose={() => setSelectedMode(null)}
      />
    </div>
  );
}
