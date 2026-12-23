import { useMemo } from 'react';
import { AlertTriangle, Check, Flame, Minus, RotateCcw, X } from 'lucide-react';
import { TradingChart } from './TradingChart';
import { TaskIcon } from './TaskIcon';
import { formatShortDate } from '../utils/date';
import type { TranslationDictionary } from '../i18n/translations';
import type { OverallChartPoint, Task, TaskAnalytics } from '../types';

interface TaskDetailPanelProps {
  task: Task;
  analytics: TaskAnalytics;
  chartMode: 'area' | 'candle';
  onChartModeChange: (mode: 'area' | 'candle') => void;
  timeframeDays: 7 | 14 | 30 | 90;
  onTimeframeChange: (days: 7 | 14 | 30 | 90) => void;
  onRecoverQazo: (taskId: string, count: 1 | 2) => void;
  t: TranslationDictionary;
}

export function TaskDetailPanel({
  task,
  analytics,
  chartMode,
  onChartModeChange,
  timeframeDays,
  onTimeframeChange,
  onRecoverQazo,
  t,
}: TaskDetailPanelProps) {
  const chartData = useMemo<OverallChartPoint[]>(() => {
    const sliced = analytics.series.slice(-timeframeDays);
    return sliced.map((entry) => ({
      date: entry.date,
      label: formatShortDate(entry.date, t.monthsShort),
      delta: entry.effectiveDelta,
      score: entry.cumulativeScore,
      open: entry.open,
      close: entry.close,
      high: entry.high,
      low: entry.low,
      greenCount: entry.rawStatus === 'green' ? 1 : 0,
      yellowCount: entry.rawStatus === 'yellow' ? 1 : 0,
      redCount: entry.rawStatus === 'red' ? 1 : 0,
      convertedCount: entry.yellowConvertedToRed ? 1 : 0,
      qazoBonus: entry.qazoBonus,
      loggedCount: 1,
      momentum: entry.effectiveDelta > 0 ? 'up' : entry.effectiveDelta < 0 ? 'down' : 'flat',
    }));
  }, [analytics.series, timeframeDays, t.monthsShort]);

  const recentLogs = useMemo(() => [...analytics.series].reverse().slice(0, 10), [analytics.series]);

  return (
    <div className="space-y-4">
      <div className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/25 bg-gradient-to-br from-amber-500/15 to-rose-500/15 text-amber-200">
              <TaskIcon name={task.icon} className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-white">{task.title}</h3>
                {analytics.qazoActive && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/50 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold tracking-wider text-rose-200">
                    <AlertTriangle className="h-3 w-3" />
                    {t.qazo.badge}
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-400">
                {t.categories[task.category]}
                {task.targetLabel ? ` · ${task.targetLabel}` : ''}
              </p>
            </div>
          </div>

          {analytics.qazoActive && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onRecoverQazo(task.id, 1)}
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/18 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/28"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.qazo.recoverOne}
              </button>
              <button
                type="button"
                onClick={() => onRecoverQazo(task.id, 2)}
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-amber-300/40 bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-500/30"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.qazo.recoverTwo}
              </button>
            </div>
          )}
        </div>

        {/* Mini KPI stats */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-white/[0.06] bg-black/30 p-3">
            <span className="text-[10px] uppercase tracking-wider text-neutral-500">{t.tasks.streakLabel}</span>
            <p className="font-num mt-1 flex items-center gap-1 text-lg font-semibold text-amber-200">
              <Flame className="h-4 w-4 text-amber-400" />
              {analytics.currentStreak}d
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-black/30 p-3">
            <span className="text-[10px] uppercase tracking-wider text-neutral-500">{t.kpi.bestStreak}</span>
            <p className="font-num mt-1 text-lg font-semibold text-white">{analytics.bestStreak}d</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-black/30 p-3">
            <span className="text-[10px] uppercase tracking-wider text-neutral-500">{t.qazo.yellowProgress}</span>
            <p className="font-num mt-1 text-lg font-semibold text-amber-300">{analytics.yellowPending}/2</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-black/30 p-3">
            <span className="text-[10px] uppercase tracking-wider text-neutral-500">{t.qazo.consecutiveReds}</span>
            <p className={`font-num mt-1 text-lg font-semibold ${analytics.consecutiveReds > 0 ? 'text-rose-400' : 'text-neutral-200'}`}>
              {analytics.consecutiveReds}
            </p>
          </div>
        </div>
      </div>

      <TradingChart
        title={t.charts.taskTitle}
        subtitle={`${task.title} · G:${analytics.totalGreen} / Y:${analytics.totalYellow} / R:${analytics.totalRed}`}
        data={chartData}
        chartMode={chartMode}
        onChartModeChange={onChartModeChange}
        timeframeDays={timeframeDays}
        onTimeframeChange={onTimeframeChange}
        t={t}
        compact
      />

      {/* Ledger History */}
      <div className="glass-card rounded-2xl p-4">
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
          {t.tasks.historyTitle}
        </h4>
        {recentLogs.length === 0 ? (
          <p className="text-xs text-neutral-500">{t.charts.noData}</p>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {recentLogs.map((entry) => (
              <div key={entry.date} className="flex items-center justify-between gap-2 py-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-lg border ${
                      entry.rawStatus === 'green'
                        ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                        : entry.rawStatus === 'yellow'
                          ? 'border-amber-500/35 bg-amber-500/15 text-amber-300'
                          : 'border-rose-500/35 bg-rose-500/15 text-rose-300'
                    }`}
                  >
                    {entry.rawStatus === 'green' ? (
                      <Check className="h-3 w-3" />
                    ) : entry.rawStatus === 'yellow' ? (
                      <Minus className="h-3 w-3" />
                    ) : (
                      <X className="h-3 w-3" />
                    )}
                  </span>
                  <div>
                    <span className="font-num text-neutral-200">{entry.date}</span>
                    {entry.yellowConvertedToRed && (
                      <span className="ml-2 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-200">
                        2Y → R
                      </span>
                    )}
                    {entry.qazoRecovered > 0 && (
                      <span className="ml-2 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-200">
                        +{entry.qazoRecovered} Qazo
                      </span>
                    )}
                    {entry.triggeredQazo && (
                      <span className="ml-2 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">
                        QAZO!
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-num font-semibold ${
                      entry.effectiveDelta > 0
                        ? 'text-emerald-400'
                        : entry.effectiveDelta < 0
                          ? 'text-rose-400'
                          : 'text-amber-300'
                    }`}
                  >
                    {entry.effectiveDelta > 0 ? `+${entry.effectiveDelta}` : entry.effectiveDelta}
                  </span>
                  <span className="font-num w-10 text-right text-neutral-500">{entry.cumulativeScore}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
