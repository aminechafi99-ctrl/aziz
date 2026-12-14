import { useId, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export interface TrendPoint {
  label: string;
  value: number;
  sublabel?: string;
}

export function AreaTrendChart({
  data,
  unit = '',
  accentColor = '#1D4ED8',
  height = 155,
}: {
  data: TrendPoint[];
  unit?: string;
  accentColor?: string;
  height?: number;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const gradientId = useId();
  const { pick } = useLanguage();

  if (data.length === 0) {
    return (
      <div className="h-32 flex items-center justify-center text-[12px] text-[#5C676E]">
        {pick('Aucune donnée disponible sur cette période.', 'No data available for this period.')}
      </div>
    );
  }

  const width = 560;
  const padX = 32;
  const padTop = 18;
  const padBottom = 24;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const niceMax = Math.max(3, Math.ceil(maxVal * 1.15));

  const coords = data.map((d, i) => {
    const x =
      data.length === 1 ? padX + plotW / 2 : padX + (i / (data.length - 1)) * plotW;
    const y = padTop + plotH - (d.value / niceMax) * plotH;
    return { ...d, x, y };
  });

  const linePath = coords
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const gridLines = [0, 1 / 3, 2 / 3, 1].map((ratio, idx) => ({
    id: `grid-${idx}`,
    y: padTop + plotH * (1 - ratio),
    val: Math.round(niceMax * ratio),
  }));

  const activePoint = hoveredIdx !== null ? coords[hoveredIdx] : null;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label={pick("Graphique d'évolution", 'Performance trend chart')}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.18" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {gridLines.map((line) => (
          <g key={line.id}>
            <line
              x1={padX}
              x2={width - padX}
              y1={line.y}
              y2={line.y}
              stroke="#E2E5E9"
              strokeDasharray="3 3"
            />
            <text
              x={padX - 6}
              y={line.y + 3}
              textAnchor="end"
              fontSize="10"
              fill="#5C676E"
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              {line.val}
            </text>
          </g>
        ))}

        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={accentColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {coords.map((pt, idx) => (
          <g
            key={`${pt.label}-${idx}`}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className="cursor-pointer"
          >
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoveredIdx === idx ? 5 : 3}
              fill="#FFFFFF"
              stroke={hoveredIdx === idx ? '#0D171A' : accentColor}
              strokeWidth="2"
            />
            <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
            <text
              x={pt.x}
              y={height - 6}
              textAnchor="middle"
              fontSize="10"
              fill={hoveredIdx === idx ? '#0D171A' : '#5C676E'}
              fontWeight={hoveredIdx === idx ? '600' : '400'}
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>

      {activePoint && (
        <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[#3F4A50] border-t border-[#E2E5E9] pt-2">
          <span className="font-semibold text-[#0D171A]">{activePoint.label}</span>
          <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
            {activePoint.value}
            {unit ? ` ${unit}` : ''}
            {activePoint.sublabel ? ` · ${activePoint.sublabel}` : ''}
          </span>
        </div>
      )}
    </div>
  );
}

export interface BreakdownBarItem {
  label: string;
  count: number;
  hint?: string;
  colorClass?: string;
}

export function BreakdownBars({
  items,
  total,
}: {
  items: BreakdownBarItem[];
  total: number;
}) {
  const safeTotal = Math.max(total, 1);

  return (
    <div className="space-y-2.5">
      {items.map((item) => {
        const pct = Math.round((item.count / safeTotal) * 100);
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-baseline justify-between gap-2 text-[12px]">
              <span className="font-medium text-[#0D171A] truncate">{item.label}</span>
              <span className="font-mono text-[#3F4A50] tabular-nums shrink-0">
                {item.count} <span className="text-[#5C676E]">({pct}%)</span>
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#F2F3F5] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-[width] duration-200 ${
                  item.colorClass ?? 'bg-[#1D4ED8]'
                }`}
                style={{ width: `${Math.max(pct, item.count > 0 ? 4 : 0)}%` }}
              />
            </div>
            {item.hint && <p className="text-[11px] text-[#5C676E]">{item.hint}</p>}
          </div>
        );
      })}
    </div>
  );
}

export function ReadinessRing({
  existingPercent,
  gapClosedPercent,
}: {
  existingPercent: number;
  gapClosedPercent: number;
}) {
  const { pick } = useLanguage();
  const totalReady = Math.min(
    100,
    Math.max(0, Math.round(existingPercent + gapClosedPercent * 0.4)),
  );
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (totalReady / 100) * circumference;

  return (
    <div className="flex items-center gap-4">
      <div className="relative w-24 h-24 shrink-0">
        <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90" aria-hidden="true">
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="#E2E5E9"
            strokeWidth="9"
          />
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="#1D4ED8"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-lg font-bold text-[#0D171A] tabular-nums">
            {totalReady}%
          </span>
          <span className="text-[10px] font-medium text-[#5C676E]">Market-Ready</span>
        </div>
      </div>

      <div className="space-y-2 text-[12px]">
        <div>
          <p className="text-[#5C676E]">
            {pick('Socle acquis (Méthode 60 %)', 'Existing base (60% Method)')}
          </p>
          <p className="font-mono text-[12.5px] font-semibold text-[#0D171A] tabular-nums">
            {existingPercent}% · {pick('Transférable', 'Transferable')}
          </p>
        </div>
        <div>
          <p className="text-[#5C676E]">
            {pick('Écarts ciblés comblés', 'Targeted gaps closed')}
          </p>
          <p className="font-mono text-[12.5px] font-semibold text-[#1D4ED8] tabular-nums">
            {gapClosedPercent}% · {pick('Plan 30/60/90 j', '30/60/90-day plan')}
          </p>
        </div>
      </div>
    </div>
  );
}

export function StatusLabel({
  tone,
  label,
}: {
  tone: 'success' | 'warning' | 'danger' | 'neutral' | 'info';
  label: string;
}) {
  const toneClasses: Record<typeof tone, string> = {
    success: 'text-[#0F766E]',
    warning: 'text-[#B45309]',
    danger: 'text-[#BE123C]',
    info: 'text-[#1D4ED8]',
    neutral: 'text-[#5C676E]',
  };

  return (
    <span className={`text-[11.5px] font-semibold whitespace-nowrap ${toneClasses[tone]}`}>
      {label}
    </span>
  );
}
