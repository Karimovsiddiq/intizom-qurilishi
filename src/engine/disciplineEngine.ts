import { addDays, compareDateKeys, formatShortDate, toDateKey } from '../utils/date';
import type {
  EvaluatedLog,
  OverallChartPoint,
  Task,
  TaskAnalytics,
  TaskLog,
  TaskStatus,
  TulipCycleState,
} from '../types';

/**
 * Core Discipline Business Rules Engine (deterministic & pure).
 *
 * Rules:
 * 1. Green  -> baseDelta = +1
 * 2. Yellow -> baseDelta = 0
 *    Every 2 accumulated yellows for a task convert into 1 Red penalty:
 *    - `yellowConvertedToRed = true`
 *    - `baseDelta = -1`
 *    - resets the task's yellow accumulator to 0
 * 3. Red    -> baseDelta = -1
 *
 * Qazo (Debt / Recovery) System:
 * - Trigger: When a task receives 2 consecutive effective Reds
 *   (either direct `red` OR a `yellow` converted via `2 Yellows = 1 Red`),
 *   Qazo Mode activates (`qazoActive = true`, `qazoDebtCount = 2`).
 * - Recovery: Logging `qazoRecovered` (`1` or `2`) on a subsequent day clears Qazo Mode
 *   and adds a positive recovery adjustment to the chart:
 *   - Recover 1 session -> `+1` bonus on top of the session credit (or ensures net >= +1)
 *   - Recover 2 sessions -> `+2` bonus to fully reverse the debt.
 *   We apply `qazoBonus = qazoRecovered` when the user explicitly clicks a Qazo recovery button.
 */
export function evaluateTaskAnalytics(taskId: string, allLogs: TaskLog[]): TaskAnalytics {
  const logs = allLogs
    .filter((l) => l.taskId === taskId)
    .sort((a, b) => compareDateKeys(a.date, b.date));

  let yellowCounter = 0;
  let consecutiveReds = 0;
  let qazoActive = false;
  let qazoDebtCount = 0;
  let qazoSinceDate: string | null = null;
  let cumulativeScore = 0;

  let currentStreak = 0;
  let bestStreak = 0;
  let totalGreen = 0;
  let totalYellow = 0;
  let totalRed = 0;
  let convertedReds = 0;
  let qazoRecoveredTotal = 0;

  const series: EvaluatedLog[] = logs.map((log) => {
    const qazoActiveBefore = qazoActive;
    let baseDelta = 0;
    let yellowConvertedToRed = false;
    let isEffectiveRed = false;
    let triggeredQazo = false;
    const recovered: 0 | 1 | 2 = qazoActiveBefore && log.qazoRecovered ? log.qazoRecovered : 0;

    if (log.status === 'green') {
      totalGreen += 1;
      baseDelta = 1;
      currentStreak += 1;
      if (currentStreak > bestStreak) bestStreak = currentStreak;
      consecutiveReds = 0;
    } else if (log.status === 'yellow') {
      totalYellow += 1;
      yellowCounter += 1;
      if (yellowCounter >= 2) {
        yellowCounter = 0;
        yellowConvertedToRed = true;
        convertedReds += 1;
        baseDelta = -1;
        isEffectiveRed = true;
        currentStreak = 0;
      } else {
        baseDelta = 0;
      }
    } else {
      totalRed += 1;
      baseDelta = -1;
      isEffectiveRed = true;
      currentStreak = 0;
    }

    let qazoBonus = 0;
    if (recovered > 0) {
      // Making up 1 or 2 missed sessions clears Qazo debt and adds positive recovery momentum.
      qazoBonus = recovered;
      qazoRecoveredTotal += recovered;
      qazoActive = false;
      qazoDebtCount = 0;
      qazoSinceDate = null;
      consecutiveReds = 0;
    } else if (isEffectiveRed) {
      consecutiveReds += 1;
      if (consecutiveReds >= 2 && !qazoActive) {
        qazoActive = true;
        qazoDebtCount = 2;
        qazoSinceDate = log.date;
        triggeredQazo = true;
      }
    } else if (log.status === 'green' && qazoActiveBefore) {
      // A normal green still keeps Qazo active until the user explicitly marks recovery,
      // so the Qazo badge remains visible for them to make up the debt.
      consecutiveReds = 0;
    }

    const effectiveDelta = baseDelta + qazoBonus;
    const open = cumulativeScore;
    const close = open + effectiveDelta;
    const high = Math.max(open, close) + (yellowConvertedToRed ? 0.15 : 0);
    const low = Math.min(open, close) - (log.status === 'yellow' && !yellowConvertedToRed ? 0.15 : 0);
    cumulativeScore = close;

    return {
      date: log.date,
      rawStatus: log.status,
      effectiveDelta,
      baseDelta,
      qazoBonus,
      yellowConvertedToRed,
      yellowCountAfter: yellowCounter,
      consecutiveRedsAfter: consecutiveReds,
      triggeredQazo,
      qazoActiveBefore,
      qazoRecovered: recovered,
      cumulativeScore,
      open,
      close,
      high,
      low,
    };
  });

  const totalLogged = totalGreen + totalYellow + totalRed;
  const completionRate = totalLogged > 0 ? Math.round(((totalGreen + totalYellow * 0.5) / totalLogged) * 100) : 0;

  return {
    taskId,
    series,
    currentScore: cumulativeScore,
    periodDelta: cumulativeScore,
    yellowPending: yellowCounter,
    consecutiveReds,
    qazoActive,
    qazoDebtCount,
    qazoSinceDate,
    currentStreak,
    bestStreak,
    totalGreen,
    totalYellow,
    totalRed,
    convertedReds,
    qazoRecoveredTotal,
    completionRate,
  };
}

/**
 * Evaluates all tasks into a fast lookup map.
 */
export function evaluateAllTasks(tasks: Task[], logs: TaskLog[]): Record<string, TaskAnalytics> {
  const map: Record<string, TaskAnalytics> = {};
  for (const task of tasks) {
    map[task.id] = evaluateTaskAnalytics(task.id, logs);
  }
  return map;
}

/**
 * Builds the combined Overall Discipline Index time-series for the trading chart.
 */
export function buildOverallChartSeries(
  tasks: Task[],
  analyticsMap: Record<string, TaskAnalytics>,
  timeframeDays: number,
  monthsShort: string[],
  endDateKey: string = toDateKey(new Date())
): OverallChartPoint[] {
  if (tasks.length === 0) return [];

  // Aggregate per-date impacts from evaluated series across all tasks
  const byDate = new Map<
    string,
    {
      delta: number;
      greenCount: number;
      yellowCount: number;
      redCount: number;
      convertedCount: number;
      qazoBonus: number;
      loggedCount: number;
    }
  >();

  let earliestDate = addDays(endDateKey, -(timeframeDays - 1));

  for (const task of tasks) {
    const analytics = analyticsMap[task.id];
    if (!analytics) continue;
    for (const point of analytics.series) {
      if (point.date < earliestDate) earliestDate = point.date;
      const bucket = byDate.get(point.date) ?? {
        delta: 0,
        greenCount: 0,
        yellowCount: 0,
        redCount: 0,
        convertedCount: 0,
        qazoBonus: 0,
        loggedCount: 0,
      };
      bucket.delta += point.effectiveDelta;
      bucket.loggedCount += 1;
      if (point.rawStatus === 'green') bucket.greenCount += 1;
      if (point.rawStatus === 'yellow') bucket.yellowCount += 1;
      if (point.rawStatus === 'red') bucket.redCount += 1;
      if (point.yellowConvertedToRed) bucket.convertedCount += 1;
      bucket.qazoBonus += point.qazoBonus;
      byDate.set(point.date, bucket);
    }
  }

  // Compute full chronological cumulative score first so timeframe slice starts at accurate level
  const allDates: string[] = [];
  let cursor = earliestDate;
  while (cursor <= endDateKey) {
    allDates.push(cursor);
    cursor = addDays(cursor, 1);
  }

  let runningScore = 0;
  const fullSeries: OverallChartPoint[] = allDates.map((date) => {
    const bucket = byDate.get(date) ?? {
      delta: 0,
      greenCount: 0,
      yellowCount: 0,
      redCount: 0,
      convertedCount: 0,
      qazoBonus: 0,
      loggedCount: 0,
    };
    const open = runningScore;
    const close = open + bucket.delta;
    // Slight organic wicks based on intraday positives vs penalties for candlestick aesthetics
    const positiveIntra = bucket.greenCount + bucket.qazoBonus;
    const negativeIntra = bucket.redCount + bucket.convertedCount;
    const high = Math.max(open, close, open + positiveIntra * 0.25);
    const low = Math.min(open, close, open - negativeIntra * 0.25);
    runningScore = close;

    const momentum: 'up' | 'flat' | 'down' =
      bucket.delta > 0 ? 'up' : bucket.delta < 0 ? 'down' : 'flat';

    return {
      date,
      label: formatShortDate(date, monthsShort),
      delta: bucket.delta,
      score: close,
      open,
      close,
      high,
      low,
      greenCount: bucket.greenCount,
      yellowCount: bucket.yellowCount,
      redCount: bucket.redCount,
      convertedCount: bucket.convertedCount,
      qazoBonus: bucket.qazoBonus,
      loggedCount: bucket.loggedCount,
      momentum,
    };
  });

  if (fullSeries.length <= timeframeDays) return fullSeries;
  return fullSeries.slice(fullSeries.length - timeframeDays);
}

/**
 * Determines the dominant mood status (`green` | `yellow` | `red`) for quotes & 3D Tulip rim glow.
 */
export function computeMoodStatus(
  tasks: Task[],
  analyticsMap: Record<string, TaskAnalytics>,
  todayLogs: TaskLog[]
): TaskStatus {
  if (tasks.length === 0) return 'green';
  const activeQazo = Object.values(analyticsMap).some((a) => a.qazoActive);
  if (activeQazo) return 'red';

  const yellows = todayLogs.filter((l) => l.status === 'yellow').length;
  const reds = todayLogs.filter((l) => l.status === 'red').length;
  const greens = todayLogs.filter((l) => l.status === 'green').length;

  if (reds > greens) return 'red';
  if (yellows > 0 && yellows >= greens) return 'yellow';
  return 'green';
}

export const TULIP_CYCLE_DAYS = 10;

/**
 * 10-Day Tulip Bloom Cycle Engine:
 * A calendar day counts as a "disciplined day" when at least 1 task is logged on that date
 * and the combined evaluated delta across all tasks on that day is positive (> 0).
 *
 * Every 10 disciplined days completes 1 full bloomed tulip and begins the next tulip
 * while keeping previously bloomed tulips in the garden:
 * - Days 0–9:   Tulip #1 grows (0/10 .. 9/10)
 * - Days 10–19: Tulip #1 completed (kept), Tulip #2 grows (0/10 .. 9/10)
 * - Days 20–29: Tulips #1–2 completed, Tulip #3 grows, etc.
 */
export function computeTulipCycle(
  tasks: Task[],
  analyticsMap: Record<string, TaskAnalytics>
): TulipCycleState {
  if (tasks.length === 0) {
    return {
      disciplinedDays: 0,
      completedTulips: 0,
      currentTulipNumber: 1,
      daysInCurrentCycle: 0,
      cycleLength: TULIP_CYCLE_DAYS,
      bloomProgress: 0.18,
    };
  }

  const dailyTotals = new Map<string, { delta: number; loggedCount: number }>();

  for (const task of tasks) {
    const analytics = analyticsMap[task.id];
    if (!analytics) continue;
    for (const point of analytics.series) {
      const prev = dailyTotals.get(point.date) ?? { delta: 0, loggedCount: 0 };
      prev.delta += point.effectiveDelta;
      prev.loggedCount += 1;
      dailyTotals.set(point.date, prev);
    }
  }

  let disciplinedDays = 0;
  for (const day of dailyTotals.values()) {
    if (day.loggedCount > 0 && day.delta > 0) {
      disciplinedDays += 1;
    }
  }

  const completedTulips = Math.floor(disciplinedDays / TULIP_CYCLE_DAYS);
  const currentTulipNumber = completedTulips + 1;
  const daysInCurrentCycle = disciplinedDays % TULIP_CYCLE_DAYS;

  // Map 0..10 cycle days smoothly to 0.18 (seed/bud) -> 1.0 (full radiant bloom)
  const rawRatio = daysInCurrentCycle / TULIP_CYCLE_DAYS;
  const bloomProgress = Number((0.18 + rawRatio * 0.82).toFixed(2));

  return {
    disciplinedDays,
    completedTulips,
    currentTulipNumber,
    daysInCurrentCycle,
    cycleLength: TULIP_CYCLE_DAYS,
    bloomProgress,
  };
}

/**
 * Legacy helper kept for compatibility; delegates to `computeTulipCycle`.
 */
export function computeBloomProgress(
  tasks: Task[],
  analyticsMap: Record<string, TaskAnalytics>
): number {
  return computeTulipCycle(tasks, analyticsMap).bloomProgress;
}
