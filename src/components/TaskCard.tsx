import {
  AlertTriangle,
  BarChart3,
  Bell,
  Check,
  Edit3,
  Flame,
  Minus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { TaskIcon } from './TaskIcon';
import type { TranslationDictionary } from '../i18n/translations';
import type { Task, TaskAnalytics, TaskLog, TaskStatus } from '../types';

interface TaskCardProps {
  task: Task;
  analytics: TaskAnalytics;
  logForDate?: TaskLog;
  isSelected?: boolean;
  t: TranslationDictionary;
  onLogStatus: (taskId: string, status: TaskStatus) => void;
  onRecoverQazo: (taskId: string, count: 1 | 2) => void;
  onClearLog: (taskId: string) => void;
  onSelect: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

export function TaskCard({
  task,
  analytics,
  logForDate,
  isSelected = false,
  t,
  onLogStatus,
  onRecoverQazo,
  onClearLog,
  onSelect,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const currentStatus = logForDate?.status;
  const evaluatedToday = logForDate
    ? analytics.series.find((s) => s.date === logForDate.date)
    : undefined;
  const hasRecoveredToday = Boolean(logForDate?.qazoRecovered);

  return (
    <div
      className={`glass-card glass-card-hover relative overflow-hidden rounded-2xl p-4 transition-all ${
        analytics.qazoActive
          ? 'border-rose-500/45 shadow-[0_0_32px_-14px_rgba(244,63,94,0.55)]'
          : isSelected
            ? 'border-amber-400/40'
            : ''
      }`}
    >
      {/* Left vertical status edge */}
      <div
        className={`absolute top-0 bottom-0 left-0 w-[3px] ${
          analytics.qazoActive
            ? 'bg-gradient-to-b from-rose-400 via-rose-500 to-amber-500'
            : currentStatus === 'green'
              ? 'bg-emerald-400'
              : currentStatus === 'yellow'
                ? 'bg-amber-400'
                : currentStatus === 'red'
                  ? 'bg-rose-500'
                  : 'bg-white/10'
        }`}
      />

      {/* Top row: Icon, title, badges, actions */}
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelect(task.id)}
          className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left"
        >
          <div
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              analytics.qazoActive
                ? 'border-rose-500/35 bg-rose-500/15 text-rose-300'
                : currentStatus === 'green'
                  ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-300'
                  : currentStatus === 'yellow'
                    ? 'border-amber-500/30 bg-amber-500/12 text-amber-300'
                    : currentStatus === 'red'
                      ? 'border-rose-500/30 bg-rose-500/12 text-rose-300'
                      : 'border-white/10 bg-white/[0.04] text-neutral-300'
            }`}
          >
            <TaskIcon name={task.icon} className="h-4 w-4" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-neutral-100">{task.title}</h3>
              {task.targetLabel && (
                <span className="font-num rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-neutral-300">
                  {task.targetLabel}
                </span>
              )}
              {task.reminderTime && (
                <span className="font-num inline-flex items-center gap-1 rounded-md border border-amber-400/25 bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-200">
                  <Bell className="h-2.5 w-2.5" />
                  {task.reminderTime}
                </span>
              )}
              {analytics.qazoActive && (
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/50 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold tracking-wider text-rose-200 animate-subtle-pulse">
                  <AlertTriangle className="h-3 w-3" />
                  {t.qazo.badge}
                </span>
              )}
              {hasRecoveredToday && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
                  <RotateCcw className="h-2.5 w-2.5" />
                  {t.qazo.recoveredTag} (+{logForDate?.qazoRecovered})
                </span>
              )}
            </div>

            {task.description && (
              <p className="mt-0.5 line-clamp-1 text-xs text-neutral-400">{task.description}</p>
            )}

            {/* Meta telemetry strip */}
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-400">
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3 w-3 text-amber-400" />
                <span className="font-num text-neutral-200">{analytics.currentStreak}d</span>
              </span>
              <span>
                {t.tasks.rateLabel}: <strong className="font-num text-neutral-200">{analytics.completionRate}%</strong>
              </span>
              <span>
                {t.charts.indexLabel}:{' '}
                <strong
                  className={`font-num ${
                    analytics.currentScore >= 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {analytics.currentScore > 0 ? `+${analytics.currentScore}` : analytics.currentScore}
                </strong>
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] ${
                  analytics.yellowPending > 0
                    ? 'border border-amber-400/30 bg-amber-500/12 text-amber-200'
                    : 'bg-white/[0.03] text-neutral-500'
                }`}
              >
                {t.qazo.yellowProgress}: <strong className="font-num">{analytics.yellowPending}/2</strong>
              </span>
            </div>
          </div>
        </button>

        {/* Action buttons */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onSelect(task.id)}
            className="cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-white/[0.07] hover:text-amber-200"
            title={t.actions.viewChart}
          >
            <BarChart3 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-white/[0.07] hover:text-white"
            title={t.actions.editTask}
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            className="cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-rose-500/15 hover:text-rose-300"
            title={t.actions.deleteTask}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Conversion notification when 2 yellows became 1 red on this date */}
      {evaluatedToday?.yellowConvertedToRed && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span>{t.qazo.conversionAlert}</span>
        </div>
      )}

      {/* Qazo Recovery Controls */}
      {analytics.qazoActive && (
        <div className="mt-3 rounded-xl border border-rose-500/35 bg-gradient-to-r from-rose-500/14 via-rose-500/8 to-amber-500/10 p-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-rose-200">{t.qazo.title}</p>
              <p className="text-[11px] text-rose-200/75">{t.qazo.subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onRecoverQazo(task.id, 1)}
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/18 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-100 transition-colors hover:bg-emerald-500/28"
              >
                <RotateCcw className="h-3 w-3" />
                {t.qazo.recoverOne}
              </button>
              <button
                type="button"
                onClick={() => onRecoverQazo(task.id, 2)}
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-amber-300/40 bg-amber-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 transition-colors hover:bg-amber-500/30"
              >
                <RotateCcw className="h-3 w-3" />
                {t.qazo.recoverTwo}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thumb-friendly Green / Yellow / Red daily check-in buttons */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() =>
            currentStatus === 'green' && !hasRecoveredToday
              ? onClearLog(task.id)
              : onLogStatus(task.id, 'green')
          }
          className={`cursor-pointer flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all active:scale-[0.98] ${
            currentStatus === 'green'
              ? 'border-emerald-400/60 bg-emerald-500/22 text-emerald-100 shadow-[0_0_20px_-8px_rgba(16,185,129,0.8)]'
              : 'border-white/8 bg-white/[0.03] text-neutral-300 hover:border-emerald-500/35 hover:bg-emerald-500/10 hover:text-emerald-200'
          }`}
        >
          <Check className="h-3.5 w-3.5" />
          <span>{t.statuses.green}</span>
          <span className="font-num hidden text-[10px] opacity-75 sm:inline">+1</span>
        </button>

        <button
          type="button"
          onClick={() =>
            currentStatus === 'yellow' ? onClearLog(task.id) : onLogStatus(task.id, 'yellow')
          }
          className={`cursor-pointer flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all active:scale-[0.98] ${
            currentStatus === 'yellow'
              ? 'border-amber-400/60 bg-amber-500/22 text-amber-100 shadow-[0_0_20px_-8px_rgba(245,158,11,0.75)]'
              : 'border-white/8 bg-white/[0.03] text-neutral-300 hover:border-amber-500/35 hover:bg-amber-500/10 hover:text-amber-200'
          }`}
        >
          <Minus className="h-3.5 w-3.5" />
          <span>{t.statuses.yellow}</span>
          <span className="font-num hidden text-[10px] opacity-75 sm:inline">0</span>
        </button>

        <button
          type="button"
          onClick={() =>
            currentStatus === 'red' ? onClearLog(task.id) : onLogStatus(task.id, 'red')
          }
          className={`cursor-pointer flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all active:scale-[0.98] ${
            currentStatus === 'red'
              ? 'border-rose-400/65 bg-rose-500/24 text-rose-100 shadow-[0_0_20px_-8px_rgba(244,63,94,0.85)]'
              : 'border-white/8 bg-white/[0.03] text-neutral-300 hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-200'
          }`}
        >
          <X className="h-3.5 w-3.5" />
          <span>{t.statuses.red}</span>
          <span className="font-num hidden text-[10px] opacity-75 sm:inline">−1</span>
        </button>
      </div>
    </div>
  );
}
