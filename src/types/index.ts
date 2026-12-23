export type Language = 'uz' | 'ru' | 'en';

export type TaskStatus = 'green' | 'yellow' | 'red';

export type TaskCategory = 'body' | 'spirit' | 'mind' | 'craft';

export type TaskIconName =
  | 'dumbbell'
  | 'activity'
  | 'moon'
  | 'code'
  | 'book-open'
  | 'flame'
  | 'droplets'
  | 'compass'
  | 'heart'
  | 'sunrise';

/**
 * Core habit/task entity.
 * Includes `user_id` from Phase 1 so Phase 2 (Supabase + RLS) requires zero schema changes.
 */
export interface Task {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  icon: TaskIconName;
  targetLabel?: string;
  sortOrder: number;
  createdAt: string; // ISO date string YYYY-MM-DD
  updatedAt: string; // ISO timestamp
  archived?: boolean;
  reminderTime?: string | null; // Optional HH:mm (24h) per-task reminder
}

/**
 * Daily log entry for a single task on a specific calendar date (`YYYY-MM-DD`).
 * `qazoRecovered`: 1 or 2 when the user made up missed session(s) from Qazo debt.
 */
export interface TaskLog {
  id: string;
  user_id: string;
  taskId: string;
  date: string; // YYYY-MM-DD
  status: TaskStatus;
  qazoRecovered?: 1 | 2;
  note?: string;
  updatedAt: string; // ISO timestamp
}

export interface AppSettings {
  user_id: string;
  language: Language;
  chartMode: 'area' | 'candle';
  timeframeDays: 7 | 14 | 30 | 90;
  reminderEnabled?: boolean;
  reminderTime?: string; // HH:mm (24h), e.g. "21:00"
  updatedAt: string;
}

export interface PersistedState {
  version: number;
  user_id: string;
  tasks: Task[];
  logs: TaskLog[];
  settings: AppSettings;
  shuffleBags: Record<string, string[]>;
}

/**
 * Computed metrics for a single log entry after running the chronological discipline engine.
 */
export interface EvaluatedLog {
  date: string;
  rawStatus: TaskStatus;
  effectiveDelta: number; // +1 (green), 0 (1st yellow), -1 (red or 2nd yellow), +qazoRecovered bonus
  baseDelta: number;
  qazoBonus: number;
  yellowConvertedToRed: boolean;
  yellowCountAfter: number; // 0 or 1
  consecutiveRedsAfter: number;
  triggeredQazo: boolean;
  qazoActiveBefore: boolean;
  qazoRecovered: 0 | 1 | 2;
  cumulativeScore: number;
  open: number;
  close: number;
  high: number;
  low: number;
}

export interface TaskAnalytics {
  taskId: string;
  series: EvaluatedLog[];
  currentScore: number;
  periodDelta: number;
  yellowPending: number; // 0 or 1 (out of 2)
  consecutiveReds: number;
  qazoActive: boolean;
  qazoDebtCount: number; // 0, 1, or 2 sessions owed
  qazoSinceDate: string | null;
  currentStreak: number;
  bestStreak: number;
  totalGreen: number;
  totalYellow: number;
  totalRed: number;
  convertedReds: number;
  qazoRecoveredTotal: number;
  completionRate: number; // 0-100
}

export interface OverallChartPoint {
  date: string;
  label: string;
  delta: number;
  score: number;
  open: number;
  close: number;
  high: number;
  low: number;
  greenCount: number;
  yellowCount: number;
  redCount: number;
  convertedCount: number;
  qazoBonus: number;
  loggedCount: number;
  momentum: 'up' | 'flat' | 'down';
}

export interface QuoteItem {
  id: string;
  category: TaskStatus;
  text: Record<Language, string>;
  author?: Record<Language, string>;
}

export type NavTab = 'dashboard' | 'tasks' | 'charts' | 'garden' | 'settings';

/**
 * 10-day tulip bloom cycle telemetry.
 * Every 10 disciplined days completes 1 full bloom and starts the next tulip while keeping previous ones.
 */
export interface TulipCycleState {
  disciplinedDays: number;
  completedTulips: number;
  currentTulipNumber: number;
  daysInCurrentCycle: number; // 0..9
  cycleLength: number; // 10
  bloomProgress: number; // 0.18..1.0 for 3D petal opening
}
