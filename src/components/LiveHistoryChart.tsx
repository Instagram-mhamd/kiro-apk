import {StatusHistoryEntry} from '../services/mcApi';

interface LiveHistoryChartProps {
  entries: StatusHistoryEntry[];
}

export function LiveHistoryChart({entries}: LiveHistoryChartProps) {
  if (entries.length === 0) {
    return (
      <div className="flex h-28 items-center justify-center rounded-2xl border border-white/[0.06] bg-[#0D1017] px-4 text-center text-xs text-[#9CA3AF]">
        ستظهر هنا قراءات عدد اللاعبين الفعلية تلقائياً مع كل فحص مباشر للسيرفر.
      </div>
    );
  }

  const maxPlayers = Math.max(1, ...entries.map((e) => e.playersOnline));
  const width = 420;
  const height = 104;
  const padX = 10;
  const padY = 14;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = entries.map((entry, idx) => {
    const x = entries.length === 1 ? width / 2 : padX + (idx / (entries.length - 1)) * innerW;
    const y = padY + innerH - (entry.playersOnline / maxPlayers) * innerH;
    return {x, y, entry};
  });

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`
      : '';

  const latest = entries[entries.length - 1];
  const avgPing = Math.round(
    entries.reduce((acc, item) => acc + item.latencyMs, 0) / entries.length
  );

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#0D1017] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9CA3AF]">
        <span>سجل الفحوصات الفعلية ({entries.length})</span>
        <div className="flex items-center gap-2 font-mono tabular-nums text-[#D1D5DB]">
          <span>أعلى: {Math.max(...entries.map((e) => e.playersOnline))}</span>
          <span aria-hidden="true">·</span>
          <span>متوسط: {avgPing}ms</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-24 w-full overflow-visible"
        role="img"
        aria-label="مخطط عدد اللاعبين خلال الفحوصات المباشرة"
      >
        <defs>
          <linearGradient id="kiroGoldFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#F5C542" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#F5C542" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        <line
          x1={padX}
          x2={width - padX}
          y1={height - padY}
          y2={height - padY}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />

        {areaPath && <path d={areaPath} fill="url(#kiroGoldFill)" />}
        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#F5C542"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((pt, i) => (
          <circle
            key={`${pt.entry.timestamp}-${i}`}
            cx={pt.x}
            cy={pt.y}
            r={i === points.length - 1 ? 4.5 : 2.5}
            fill={pt.entry.online ? '#F5C542' : '#EF4444'}
          />
        ))}
      </svg>

      <div className="mt-2 flex items-center justify-between text-[11px] text-[#9CA3AF] tabular-nums">
        <span>
          أول فحص:{' '}
          {new Date(entries[0].timestamp).toLocaleTimeString('ar', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
        <span>
          آخر فحص:{' '}
          {new Date(latest.timestamp).toLocaleTimeString('ar', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
    </div>
  );
}
