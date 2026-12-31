import {FormEvent, useState} from 'react';
import {Check, Copy, Loader2, Search, UserCheck, Users} from 'lucide-react';
import {
  lookupPlayerProfile,
  PlayerProfileResult,
  ServerStatusData,
} from '../services/mcApi';
import {ResilientImage} from './ResilientImage';

interface PlayersTabProps {
  status: ServerStatusData | null;
  loading: boolean;
  onRefresh: () => void;
}

export function PlayersTab({status, loading, onRefresh}: PlayersTabProps) {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [profile, setProfile] = useState<PlayerProfileResult | null>(null);
  const [copiedUuid, setCopiedUuid] = useState(false);

  const runLookup = async (name: string) => {
    setSearching(true);
    setSearchError(null);
    try {
      const result = await lookupPlayerProfile(name);
      setProfile(result);
    } catch (err) {
      setProfile(null);
      setSearchError(err instanceof Error ? err.message : 'تعذر البحث عن اللاعب.');
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    void runLookup(query);
  };

  const copyUuid = async () => {
    if (!profile?.uuid) return;
    try {
      await navigator.clipboard.writeText(profile.uuid);
      setCopiedUuid(true);
      window.setTimeout(() => setCopiedUuid(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-8">
      {/* Online players returned live by the server */}
      <section className="rounded-3xl border border-white/[0.08] bg-[#11141C] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
          <div>
            <h2 className="text-xl font-bold text-white">اللاعبون المتصلون الآن</h2>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              تُجلب القائمة والصور الرمزية مباشرة من الإنترنت عند توفرها من السيرفر.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-semibold text-[#F5C542] tabular-nums">
              {status?.online ? `${status.playersOnline} / ${status.playersMax}` : '0 / 0'}
            </span>
            <button
              type="button"
              onClick={onRefresh}
              className="min-h-[44px] rounded-xl border border-white/10 bg-[#171B26] px-4 py-2 text-xs font-semibold text-[#F4F5F7] transition-colors hover:bg-[#1F2433] whitespace-nowrap shrink-0"
            >
              تحديث القائمة
            </button>
          </div>
        </div>

        {loading && !status ? (
          <div className="flex min-h-[140px] items-center justify-center gap-2 text-sm text-[#9CA3AF]">
            <Loader2 className="h-5 w-5 animate-spin text-[#F5C542]" />
            <span>جاري قراءة حالة اللاعبين...</span>
          </div>
        ) : status?.playerList && status.playerList.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {status.playerList.map((player) => (
              <button
                key={`${player.name}-${player.uuid ?? ''}`}
                type="button"
                onClick={() => {
                  setQuery(player.name);
                  void runLookup(player.name);
                }}
                className="flex min-h-[64px] items-center gap-3 rounded-2xl border border-white/[0.06] bg-[#171B26] p-3 text-right transition-colors hover:border-[#F5C542]/40 hover:bg-[#1C2130]"
              >
                <ResilientImage
                  src={`https://mc-heads.net/avatar/${encodeURIComponent(player.name)}/64`}
                  alt={`صورة اللاعب ${player.name}`}
                  className="h-11 w-11 shrink-0 rounded-xl bg-[#090A0F] object-cover"
                  pixelated
                />
                <div className="min-w-0 flex-1">
                  <div dir="ltr" className="truncate text-right font-mono text-sm font-semibold text-white">
                    {player.name}
                  </div>
                  <div className="text-xs text-[#9CA3AF]">اضغط لعرض السكن وملف Mojang</div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-[#0D1017] px-4 py-10 text-center">
            <Users className="h-8 w-8 text-[#6B7280]" />
            <p className="mt-3 text-sm font-semibold text-[#E5E7EB]">
              {status?.online
                ? status.playersOnline > 0
                  ? `يوجد ${status.playersOnline} لاعب متصل حالياً، لكن السيرفر يخفي الأسماء التفصيلية.`
                  : 'لا يوجد لاعبون متصلون في هذه اللحظة.'
                : 'السيرفر غير متصل حالياً أو قيد التشغيل.'}
            </p>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              يمكنك استخدام أداة البحث بالأسفل لاستعراض سكن وملف أي لاعب ماين كرافت مباشرة.
            </p>
          </div>
        )}
      </section>

      {/* Live player skin & UUID lookup */}
      <section className="rounded-3xl border border-white/[0.08] bg-[#11141C] p-5 sm:p-6">
        <div className="max-w-xl">
          <h2 className="text-xl font-bold text-white">البحث عن سكن وملف لاعب</h2>
          <p className="mt-1 text-sm text-[#9CA3AF]">
            أدخل اسم أي لاعب Java لجلب مجسم السكن الحقيقي ومعرّف UUID من خوادم Mojang المجانية.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="text"
              dir="ltr"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Notch, Dream, Technoblade..."
              className="min-h-[48px] w-full rounded-xl border border-white/10 bg-[#090A0F] pr-11 pl-4 text-left font-mono text-sm text-white placeholder-[#6B7280] focus:border-[#F5C542] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={searching || !query.trim()}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#F5C542] px-6 py-2.5 text-sm font-bold text-[#090A0F] transition-colors hover:bg-[#FFDA6B] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserCheck className="h-4 w-4" />}
            <span>{searching ? 'جاري البحث...' : 'بحث عن اللاعب'}</span>
          </button>
        </form>

        {searchError && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            {searchError}
          </div>
        )}

        {profile && (
          <div className="mt-6 grid items-center gap-6 rounded-2xl border border-white/[0.08] bg-[#0D1017] p-5 sm:grid-cols-[180px_1fr]">
            <div className="flex items-center justify-center rounded-2xl bg-[#171B26] p-4">
              <ResilientImage
                src={profile.bodyUrl}
                alt={`مجسم سكن اللاعب ${profile.username}`}
                className="h-44 w-auto object-contain"
                fallbackLabel={profile.username}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <ResilientImage
                  src={profile.avatarUrl}
                  alt={`رأس اللاعب ${profile.username}`}
                  className="h-12 w-12 rounded-xl bg-[#171B26]"
                  pixelated
                />
                <div>
                  <h3 dir="ltr" className="text-right font-mono text-2xl font-bold text-white">
                    {profile.username}
                  </h3>
                  <p className="text-xs text-[#9CA3AF]">
                    حساب Java موثّق عبر Mojang API
                  </p>
                </div>
              </div>

              <div className="space-y-2 border-t border-white/[0.06] pt-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[#9CA3AF]">معرّف UUID</span>
                  <button
                    type="button"
                    onClick={() => void copyUuid()}
                    className="inline-flex min-h-[36px] items-center gap-2 rounded-lg bg-[#171B26] px-3 py-1 font-mono text-xs text-[#E5E7EB] hover:bg-[#1F2433]"
                  >
                    <span dir="ltr" className="max-w-[200px] truncate sm:max-w-none">
                      {profile.uuid}
                    </span>
                    {copiedUuid ? (
                      <Check className="h-3.5 w-3.5 text-[#F5C542]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#9CA3AF]" />
                    )}
                  </button>
                </div>

                {profile.createdAt && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#9CA3AF]">تاريخ الإنشاء</span>
                    <span dir="ltr" className="font-mono text-xs text-[#E5E7EB] tabular-nums">
                      {profile.createdAt}
                    </span>
                  </div>
                )}

                {profile.skinUrl && (
                  <div className="pt-2">
                    <a
                      href={profile.skinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#171B26] px-4 py-2 text-xs font-semibold text-[#F5C542] transition-colors hover:bg-[#1F2433]"
                    >
                      تحميل صورة السكن الأصلية PNG
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
