import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CandlestickChart, LineChart, TrendingDown, TrendingUp } from 'lucide-react';
import type { TranslationDictionary } from '../i18n/translations';
import type { OverallChartPoint } from '../types';

interface TradingChartProps {
  title: string;
  subtitle?: string;
  data: OverallChartPoint[];
  chartMode: 'area' | 'candle';
  onChartModeChange: (mode: 'area' | 'candle') => void;
  timeframeDays: 7 | 14 | 30 | 90;
  onTimeframeChange: (days: 7 | 14 | 30 | 90) => void;
  t: TranslationDictionary;
  compact?: boolean;
  hideTimeframe?: boolean;
}

const TIMEFRAMES: { value: 7 | 14 | 30 | 90; labelKey: string }[] = [
  { value: 7, labelKey: '7D' },
  { value: 14, labelKey: '14D' },
  { value: 30, labelKey: '30D' },
  { value: 90, labelKey: '90D' },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: OverallChartPoint }>;
  t: TranslationDictionary;
}

function TradingTooltip({ active, payload, t }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  const deltaPositive = point.delta > 0;
  const deltaNegative = point.delta < 0;

  return (
    <div className="min-w-[180px] rounded-xl border border-white/12 bg-[#0b0b0e]/95 p-3 shadow-2xl backdrop-blur-xl">
      <div className="mb-2 flex items-center justify-between border-b border-white/8 pb-1.5">
        <span className="text-[11px] font-medium text-neutral-300">{point.date}</span>
        <span
          className={`font-num text-[11px] font-semibold ${
            deltaPositive
              ? 'text-emerald-400'
              : deltaNegative
                ? 'text-rose-400'
                : 'text-amber-300'
          }`}
        >
          {point.delta > 0 ? `+${point.delta}` : point.delta}
        </span>
      </div>

      <div className="space-y-1.5 text-[11px]">
        <div className="flex items-center justify-between">
          <span className="text-neutral-400">{t.charts.indexLabel}</span>
          <span className="font-num font-semibold text-neutral-100">{point.score}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {t.statuses.greenShort}
          </span>
          <span className="font-num text-neutral-200">{point.greenCount}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-amber-300">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
            {t.statuses.yellowShort}
          </span>
          <span className="font-num text-neutral-200">{point.yellowCount}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-rose-400">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
            {t.statuses.redShort}
          </span>
          <span className="font-num text-neutral-200">{point.redCount}</span>
        </div>

        {point.convertedCount > 0 && (
          <div className="mt-1 rounded-md border border-amber-400/20 bg-amber-500/10 px-2 py-1 text-[10px] text-amber-200">
            {t.charts.convertedLabel}: {point.convertedCount} (−{point.convertedCount})
          </div>
        )}
        {point.qazoBonus > 0 && (
          <div className="mt-1 rounded-md border border-emerald-400/20 bg-emerald-500/10 px-2 py-1 text-[10px] text-emerald-200">
            {t.charts.qazoBonusLabel}: +{point.qazoBonus}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Custom OHLC Candlestick renderer for Recharts ComposedChart.
 * Uses the pixel geometry (`y`, `height`) computed by Recharts for `candleRange: [low, high]`
 * so wicks and bodies always align accurately with the Y axis in every Recharts 2.x version.
 */
interface CandleShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: OverallChartPoint;
}

function CandleStickShape(props: CandleShapeProps) {
  const { x = 0, y = 0, width = 10, height = 0, payload } = props;
  if (!payload) return null;

  const isUp = payload.delta > 0;
  const isDown = payload.delta < 0;
  const color = isUp ? '#10b981' : isDown ? '#f43f5e' : '#f59e0b';

  // In Recharts, negative heights can happen when values are inverted; normalize cleanly.
  const topY = height >= 0 ? y : y + height;
  const spanPx = Math.abs(height);
  const valueSpan = payload.high - payload.low;

  const toPx = (val: number) => {
    if (valueSpan <= 0 || spanPx <= 0) return topY + spanPx / 2;
    return topY + ((payload.high - val) / valueSpan) * spanPx;
  };

  const highY = topY;
  const lowY = topY + spanPx;
  const openY = toPx(payload.open);
  const closeY = toPx(payload.close);

  const bodyTop = Math.min(openY, closeY);
  const rawHeight = Math.abs(closeY - openY);
  const bodyHeight = Math.max(3, rawHeight);
  const centerX = x + width / 2;
  const candleWidth = Math.max(5, Math.min(18, width * 0.62));

  return (
    <g>
      <line
        x1={centerX}
        x2={centerX}
        y1={highY}
        y2={lowY}
        stroke={color}
        strokeWidth={1.6}
        strokeOpacity={0.9}
      />
      <rect
        x={centerX - candleWidth / 2}
        y={rawHeight < 3 ? bodyTop - 1.5 : bodyTop}
        width={candleWidth}
        height={bodyHeight}
        rx={1.5}
        fill={color}
        fillOpacity={0.92}
        stroke={color}
        strokeWidth={1}
      />
    </g>
  );
}

export function TradingChart({
  title,
  subtitle,
  data,
  chartMode,
  onChartModeChange,
  timeframeDays,
  onTimeframeChange,
  t,
  compact = false,
  hideTimeframe = false,
}: TradingChartProps) {
  const stats = useMemo(() => {
    if (data.length === 0) {
      return { latest: 0, start: 0, change: 0, high: 0, low: 0, isPositive: true, domainMin: -2, domainMax: 2 };
    }
    const latest = data[data.length - 1].score;
    const start = data[0].open;
    const change = latest - start;
    const high = Math.max(...data.map((d) => d.high));
    const low = Math.min(...data.map((d) => d.low));
    const pad = Math.max(1, (high - low) * 0.14);
    return {
      latest,
      start,
      change,
      high,
      low,
      isPositive: change >= 0,
      domainMin: Math.floor(low - pad),
      domainMax: Math.ceil(high + pad),
    };
  }, [data]);

  const strokeColor = stats.isPositive ? '#10b981' : '#f43f5e';
  const gradientId = useMemo(
    () => `disciplineGrad-${compact ? 'c' : 'm'}-${stats.isPositive ? 'up' : 'dn'}`,
    [compact, stats.isPositive]
  );

  // For Recharts custom candle shapes, ensure zero-range flat days still invoke the shape renderer
  const candleData = useMemo(
    () =>
      data.map((pt) => ({
        ...pt,
        candleRange: [pt.low, pt.high === pt.low ? pt.high + 0.001 : pt.high] as [number, number],
      })),
    [data]
  );

  return (
    <div className="glass-card relative overflow-hidden rounded-2xl p-4 sm:p-5">
      {/* Subtle rim accent */}
      <div
        className={`pointer-events-none absolute -top-20 -right-16 h-44 w-44 rounded-full blur-3xl ${
          stats.isPositive ? 'bg-emerald-500/12' : 'bg-rose-500/14'
        }`}
      />

      <div className="relative flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-neutral-100 sm:text-base">{title}</h2>
            <span
              className={`font-num inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                stats.isPositive
                  ? 'border border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                  : 'border border-rose-500/25 bg-rose-500/10 text-rose-300'
              }`}
            >
              {stats.isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {stats.change > 0 ? `+${stats.change}` : stats.change}
            </span>
          </div>
          {subtitle && <p className="mt-0.5 text-xs text-neutral-400">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!hideTimeframe && (
            <div className="inline-flex rounded-lg border border-white/10 bg-black/40 p-0.5">
              {TIMEFRAMES.map((tf) => {
                const active = timeframeDays === tf.value;
                return (
                  <button
                    key={tf.value}
                    type="button"
                    onClick={() => onTimeframeChange(tf.value)}
                    className={`font-num cursor-pointer rounded-md px-2 py-1 text-[10px] font-medium transition-colors ${
                      active ? 'bg-white/12 text-white' : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    {tf.labelKey}
                  </button>
                );
              })}
            </div>
          )}

          <div className="inline-flex rounded-lg border border-white/10 bg-black/40 p-0.5">
            <button
              type="button"
              onClick={() => onChartModeChange('area')}
              className={`cursor-pointer inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium transition-colors ${
                chartMode === 'area' ? 'bg-white/12 text-white' : 'text-neutral-400 hover:text-neutral-200'
              }`}
              title={t.charts.areaMode}
            >
              <LineChart className="h-3 w-3" />
              <span className="hidden sm:inline">{t.charts.areaMode}</span>
            </button>
            <button
              type="button"
              onClick={() => onChartModeChange('candle')}
              className={`cursor-pointer inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium transition-colors ${
                chartMode === 'candle' ? 'bg-white/12 text-white' : 'text-neutral-400 hover:text-neutral-200'
              }`}
              title={t.charts.candleMode}
            >
              <CandlestickChart className="h-3 w-3" />
              <span className="hidden sm:inline">{t.charts.candleMode}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ticker stats row */}
      <div className="relative mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-b border-white/[0.06] pb-3">
        <div>
          <span className="font-num text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {stats.latest}
          </span>
          <span className="ml-1.5 text-[11px] uppercase tracking-wider text-neutral-500">pts</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="text-neutral-400">
            {t.charts.high}: <strong className="font-num text-emerald-300">{stats.high.toFixed(1).replace(/\.0$/, '')}</strong>
          </span>
          <span className="text-neutral-400">
            {t.charts.low}: <strong className="font-num text-rose-300">{stats.low.toFixed(1).replace(/\.0$/, '')}</strong>
          </span>
          <span className="text-neutral-400">
            {t.charts.change}:{' '}
            <strong className={`font-num ${stats.isPositive ? 'text-emerald-300' : 'text-rose-300'}`}>
              {stats.change > 0 ? `+${stats.change}` : stats.change}
            </strong>
          </span>
        </div>
      </div>

      {/* Main Chart Viewport */}
      <div className={`relative mt-3 w-full ${compact ? 'h-[210px]' : 'h-[260px] sm:h-[300px]'}`}>
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-white/10 text-xs text-neutral-500">
            {t.charts.noData}
          </div>
        ) : chartMode === 'area' ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={0.34} />
                  <stop offset="65%" stopColor={strokeColor} stopOpacity={0.07} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.045)" strokeDasharray="3 4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#737373', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
                minTickGap={22}
              />
              <YAxis
                domain={[stats.domainMin, stats.domainMax]}
                tick={{ fill: '#737373', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine y={0} stroke="rgba(255,255,255,0.12)" strokeDasharray="2 3" />
              <Tooltip
                content={<TradingTooltip t={t} />}
                cursor={{ stroke: 'rgba(245,158,11,0.35)', strokeWidth: 1, strokeDasharray: '3 3' }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke={strokeColor}
                strokeWidth={2.2}
                fill={`url(#${gradientId})`}
                activeDot={{ r: 5, strokeWidth: 2, stroke: '#050505', fill: strokeColor }}
                dot={(dotProps) => {
                  const pt = dotProps.payload as OverallChartPoint;
                  if (!pt.convertedCount && !pt.qazoBonus) return <g key={`empty-${dotProps.index}`} />;
                  const color = pt.qazoBonus ? '#34d399' : '#f59e0b';
                  return (
                    <circle
                      key={`dot-${dotProps.index}`}
                      cx={dotProps.cx}
                      cy={dotProps.cy}
                      r={3.5}
                      fill={color}
                      stroke="#050505"
                      strokeWidth={1.5}
                    />
                  );
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={candleData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.045)" strokeDasharray="3 4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#737373', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
                minTickGap={22}
              />
              <YAxis
                domain={[stats.domainMin, stats.domainMax]}
                tick={{ fill: '#737373', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine y={0} stroke="rgba(255,255,255,0.12)" strokeDasharray="2 3" />
              <Tooltip
                content={<TradingTooltip t={t} />}
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
              />
              <Bar
                dataKey="candleRange"
                shape={(shapeProps: unknown) => <CandleStickShape {...(shapeProps as CandleShapeProps)} />}
                isAnimationActive={false}
              >
                {candleData.map((entry) => (
                  <Cell
                    key={entry.date}
                    fill={
                      entry.delta > 0 ? '#10b981' : entry.delta < 0 ? '#f43f5e' : '#f59e0b'
                    }
                  />
                ))}
              </Bar>
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Bottom micro delta bar strip */}
      {data.length > 0 && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.05] pt-2.5 text-[10px] text-neutral-500">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {t.statuses.greenShort} (+1)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              {t.statuses.yellowShort} (0 / 2→−1)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-400" />
              {t.statuses.redShort} (−1)
            </span>
          </div>
          <span className="hidden sm:inline font-num">{data.length}d</span>
        </div>
      )}
    </div>
  );
}
