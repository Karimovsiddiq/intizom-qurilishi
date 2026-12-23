import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient, isCloudDriverEnabled } from '../lib/supabase';
import { addDays, toDateKey } from '../utils/date';
import type {
  AppSettings,
  Language,
  PersistedState,
  Task,
  TaskCategory,
  TaskIconName,
  TaskLog,
  TaskStatus,
} from '../types';

export const DEFAULT_USER_ID = 'local-user';
export const STORAGE_KEY = 'intizom_qurilishi_state_v1';
const SCHEMA_VERSION = 1;

/**
 * Repository interface shared by LocalStorageRepository (offline-first Phase 1)
 * and SupabaseStorageRepository (cloud sync Phase 2).
 */
export interface StorageRepository {
  readonly driver: 'local' | 'supabase';
  loadState(): PersistedState;
  saveState(state: PersistedState): void;
  resetToDemo(): PersistedState;
  resetToEmpty(currentSettings?: AppSettings): PersistedState;
  importJson(rawJson: string): PersistedState;
  exportJson(state: PersistedState): string;
}

export interface CloudLoadResult {
  state: PersistedState | null;
  isCloudEmpty: boolean;
}

export function createDefaultSettings(userId: string = DEFAULT_USER_ID): AppSettings {
  return {
    user_id: userId,
    language: 'uz',
    chartMode: 'area',
    timeframeDays: 14,
    reminderEnabled: false,
    reminderTime: '21:00',
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Builds rich, realistic demo/seed data spanning the past 14 days so the user can
 * immediately inspect:
 * - Rising emerald discipline charts
 * - A `2 Yellows = 1 Red` conversion inside history
 * - An active `Qazo` alert on a task ready to be recovered today
 * - 14 disciplined days = Tulip #1 bloomed + Tulip #2 at 4/10 days
 */
export function buildSeedState(userId: string = DEFAULT_USER_ID): PersistedState {
  const today = toDateKey(new Date());
  const nowIso = new Date().toISOString();
  const startDate = addDays(today, -14);

  const tasks: Task[] = [
    {
      id: 'task-pushups',
      user_id: userId,
      title: 'Push-ups & Mobility',
      description: 'Ertalabki quvvat va bo‘yin mashqlari (3×20)',
      category: 'body',
      icon: 'dumbbell',
      targetLabel: '3 × 20',
      sortOrder: 0,
      createdAt: startDate,
      updatedAt: nowIso,
    },
    {
      id: 'task-neck',
      user_id: userId,
      title: 'Neck Exercises',
      description: 'Bo‘yin va yelka chigilini yozish mashqlari',
      category: 'body',
      icon: 'activity',
      targetLabel: '10 min',
      sortOrder: 1,
      createdAt: startDate,
      updatedAt: nowIso,
    },
    {
      id: 'task-prayer',
      user_id: userId,
      title: 'Daily Prayer',
      description: 'Vaqtida va xushu bilan ado etish',
      category: 'spirit',
      icon: 'moon',
      targetLabel: '5 / 5',
      sortOrder: 2,
      createdAt: startDate,
      updatedAt: nowIso,
    },
    {
      id: 'task-coding',
      user_id: userId,
      title: 'Coding & Study',
      description: 'Chuqur fokus bilan loyiha va algoritm mashqi',
      category: 'craft',
      icon: 'code',
      targetLabel: '90 min',
      sortOrder: 3,
      createdAt: startDate,
      updatedAt: nowIso,
    },
    {
      id: 'task-reading',
      user_id: userId,
      title: 'Reading',
      description: 'Uxlashdan oldin tinch mutolaa',
      category: 'mind',
      icon: 'book-open',
      targetLabel: '25 bet',
      sortOrder: 4,
      createdAt: startDate,
      updatedAt: nowIso,
    },
  ];

  const patterns: Record<string, string> = {
    'task-pushups': 'g g y g g g y g g g g g g g',
    'task-neck': 'g y g g g g y g g g g y g g',
    'task-prayer': 'g g g g g g g g g g g g g g',
    'task-coding': 'g g g y r g g g g y g g r r',
    'task-reading': 'g g y y g g r g g y g g g y',
  };

  const logs: TaskLog[] = [];
  for (const task of tasks) {
    const tokens = (patterns[task.id] ?? '').split(' ').filter(Boolean);
    tokens.forEach((token, idx) => {
      const offset = idx - tokens.length; // -14 .. -1
      const date = addDays(today, offset);
      const status = token === 'g' ? 'green' : token === 'y' ? 'yellow' : 'red';
      logs.push({
        id: `${task.id}_${date}`,
        user_id: userId,
        taskId: task.id,
        date,
        status,
        updatedAt: nowIso,
      });
    });
  }

  logs.push({
    id: `task-prayer_${today}`,
    user_id: userId,
    taskId: 'task-prayer',
    date: today,
    status: 'green',
    updatedAt: nowIso,
  });

  return {
    version: SCHEMA_VERSION,
    user_id: userId,
    tasks,
    logs,
    settings: createDefaultSettings(userId),
    shuffleBags: {},
  };
}

/**
 * Offline-first localStorage repository (always active as primary local cache).
 */
export class LocalStorageRepository implements StorageRepository {
  readonly driver = 'local' as const;

  loadState(): PersistedState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = buildSeedState(DEFAULT_USER_ID);
        this.saveState(seed);
        return seed;
      }
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (!Array.isArray(parsed.tasks) || !Array.isArray(parsed.logs)) {
        const seed = buildSeedState(DEFAULT_USER_ID);
        this.saveState(seed);
        return seed;
      }
      return {
        version: SCHEMA_VERSION,
        user_id: parsed.user_id ?? DEFAULT_USER_ID,
        tasks: parsed.tasks,
        logs: parsed.logs,
        settings: {
          ...createDefaultSettings(parsed.user_id ?? DEFAULT_USER_ID),
          ...(parsed.settings ?? {}),
        },
        shuffleBags: parsed.shuffleBags ?? {},
      };
    } catch {
      return buildSeedState(DEFAULT_USER_ID);
    }
  }

  saveState(state: PersistedState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Gracefully ignore storage quota errors
    }
  }

  resetToDemo(): PersistedState {
    const seed = buildSeedState(DEFAULT_USER_ID);
    this.saveState(seed);
    return seed;
  }

  resetToEmpty(currentSettings?: AppSettings): PersistedState {
    const empty: PersistedState = {
      version: SCHEMA_VERSION,
      user_id: DEFAULT_USER_ID,
      tasks: [],
      logs: [],
      settings: currentSettings
        ? { ...currentSettings, updatedAt: new Date().toISOString() }
        : createDefaultSettings(DEFAULT_USER_ID),
      shuffleBags: {},
    };
    this.saveState(empty);
    return empty;
  }

  importJson(rawJson: string): PersistedState {
    const parsed = JSON.parse(rawJson) as Partial<PersistedState>;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.logs)) {
      throw new Error('INVALID_BACKUP_SCHEMA');
    }
    const userId =
      typeof parsed.user_id === 'string' && parsed.user_id ? parsed.user_id : DEFAULT_USER_ID;
    const normalized: PersistedState = {
      version: SCHEMA_VERSION,
      user_id: userId,
      tasks: parsed.tasks,
      logs: parsed.logs,
      settings: {
        ...createDefaultSettings(userId),
        ...(parsed.settings ?? {}),
      },
      shuffleBags:
        parsed.shuffleBags && typeof parsed.shuffleBags === 'object' ? parsed.shuffleBags : {},
    };
    this.saveState(normalized);
    return normalized;
  }

  exportJson(state: PersistedState): string {
    return JSON.stringify(state, null, 2);
  }
}

/* ============================================================================
 * Supabase Cloud Repository (Phase 2)
 * ========================================================================== */

interface DbTaskRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: TaskCategory;
  icon: TaskIconName;
  target_label: string | null;
  sort_order: number;
  created_at: string;
  archived: boolean;
  reminder_time?: string | null;
  updated_at: string;
}

interface DbTaskLogRow {
  id: string;
  user_id: string;
  task_id: string;
  log_date: string;
  status: TaskStatus;
  qazo_recovered: 1 | 2 | null;
  note: string | null;
  updated_at: string;
}

interface DbUserSettingsRow {
  user_id: string;
  language: Language;
  chart_mode: 'area' | 'candle';
  timeframe_days: 7 | 14 | 30 | 90;
  shuffle_bags: Record<string, string[]> | null;
  reminder_enabled?: boolean | null;
  reminder_time?: string | null;
  updated_at: string;
}

function mapTaskFromDb(row: DbTaskRow): Task {
  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    description: row.description ?? undefined,
    category: row.category,
    icon: row.icon,
    targetLabel: row.target_label ?? undefined,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    archived: row.archived,
    reminderTime: row.reminder_time ?? null,
    updatedAt: row.updated_at,
  };
}

function mapTaskToDb(task: Task, userId: string): DbTaskRow {
  return {
    id: task.id,
    user_id: userId,
    title: task.title,
    description: task.description ?? null,
    category: task.category,
    icon: task.icon,
    target_label: task.targetLabel ?? null,
    sort_order: task.sortOrder,
    created_at: task.createdAt,
    archived: Boolean(task.archived),
    reminder_time: task.reminderTime ?? null,
    updated_at: task.updatedAt || new Date().toISOString(),
  };
}

function mapLogFromDb(row: DbTaskLogRow): TaskLog {
  return {
    id: row.id,
    user_id: row.user_id,
    taskId: row.task_id,
    date: row.log_date,
    status: row.status,
    qazoRecovered: row.qazo_recovered ?? undefined,
    note: row.note ?? undefined,
    updatedAt: row.updated_at,
  };
}

function mapLogToDb(log: TaskLog, userId: string): DbTaskLogRow {
  return {
    id: log.id,
    user_id: userId,
    task_id: log.taskId,
    log_date: log.date,
    status: log.status,
    qazo_recovered: log.qazoRecovered ?? null,
    note: log.note ?? null,
    updated_at: log.updatedAt || new Date().toISOString(),
  };
}

/**
 * Re-scopes a PersistedState to a specific authenticated Supabase `user_id`.
 */
export function scopeStateToUser(state: PersistedState, userId: string): PersistedState {
  return {
    ...state,
    version: SCHEMA_VERSION,
    user_id: userId,
    tasks: state.tasks.map((t) => ({ ...t, user_id: userId })),
    logs: state.logs.map((l) => ({ ...l, user_id: userId })),
    settings: { ...state.settings, user_id: userId },
  };
}

export class SupabaseStorageRepository implements StorageRepository {
  readonly driver = 'supabase' as const;
  private readonly client: SupabaseClient;
  private readonly localCache: LocalStorageRepository;
  private readonly userId: string;

  constructor(client: SupabaseClient, userId: string, localCache: LocalStorageRepository) {
    this.client = client;
    this.userId = userId;
    this.localCache = localCache;
  }

  loadState(): PersistedState {
    // Immediate offline-first load from localStorage cache while async pull completes
    return this.localCache.loadState();
  }

  saveState(state: PersistedState): void {
    // Always mirror immediately to localStorage for instant offline resilience
    this.localCache.saveState(state);
  }

  resetToDemo(): PersistedState {
    const seed = buildSeedState(this.userId);
    this.localCache.saveState(seed);
    return seed;
  }

  resetToEmpty(currentSettings?: AppSettings): PersistedState {
    const empty = this.localCache.resetToEmpty(currentSettings);
    return scopeStateToUser(empty, this.userId);
  }

  importJson(rawJson: string): PersistedState {
    const imported = this.localCache.importJson(rawJson);
    return scopeStateToUser(imported, this.userId);
  }

  exportJson(state: PersistedState): string {
    return this.localCache.exportJson(state);
  }

  /**
   * Pulls the authenticated user's complete state from Supabase PostgreSQL.
   */
  async pullCloudState(): Promise<CloudLoadResult> {
    const [tasksRes, logsRes, settingsRes] = await Promise.all([
      this.client
        .from('tasks')
        .select('*')
        .eq('user_id', this.userId)
        .order('sort_order', { ascending: true }),
      this.client
        .from('task_logs')
        .select('*')
        .eq('user_id', this.userId)
        .order('log_date', { ascending: true }),
      this.client.from('user_settings').select('*').eq('user_id', this.userId).maybeSingle(),
    ]);

    if (tasksRes.error) throw tasksRes.error;
    if (logsRes.error) throw logsRes.error;
    if (settingsRes.error) throw settingsRes.error;

    const dbTasks = (tasksRes.data ?? []) as DbTaskRow[];
    const dbLogs = (logsRes.data ?? []) as DbTaskLogRow[];
    const dbSettings = (settingsRes.data ?? null) as DbUserSettingsRow | null;

    const isCloudEmpty = dbTasks.length === 0 && dbLogs.length === 0 && !dbSettings;
    if (isCloudEmpty) {
      return { state: null, isCloudEmpty: true };
    }

    const hydrated: PersistedState = {
      version: SCHEMA_VERSION,
      user_id: this.userId,
      tasks: dbTasks.map(mapTaskFromDb),
      logs: dbLogs.map(mapLogFromDb),
      settings: dbSettings
        ? {
            user_id: this.userId,
            language: dbSettings.language,
            chartMode: dbSettings.chart_mode,
            timeframeDays: dbSettings.timeframe_days,
            reminderEnabled: Boolean(dbSettings.reminder_enabled ?? false),
            reminderTime: dbSettings.reminder_time ?? '21:00',
            updatedAt: dbSettings.updated_at,
          }
        : createDefaultSettings(this.userId),
      shuffleBags: dbSettings?.shuffle_bags ?? {},
    };

    this.localCache.saveState(hydrated);
    return { state: hydrated, isCloudEmpty: false };
  }

  /**
   * Pushes full local state to Supabase (upserts active records and removes deleted ones).
   * Safe for both initial "Upload local data to cloud" and ongoing manual/auto sync.
   */
  async pushCloudState(state: PersistedState): Promise<PersistedState> {
    const scoped = scopeStateToUser(state, this.userId);
    const nowIso = new Date().toISOString();

    // 1. Upsert user settings & shuffle bags
    const { error: settingsErr } = await this.client.from('user_settings').upsert(
      {
        user_id: this.userId,
        language: scoped.settings.language,
        chart_mode: scoped.settings.chartMode,
        timeframe_days: scoped.settings.timeframeDays,
        shuffle_bags: scoped.shuffleBags ?? {},
        reminder_enabled: Boolean(scoped.settings.reminderEnabled ?? false),
        reminder_time: scoped.settings.reminderTime ?? '21:00',
        updated_at: nowIso,
      },
      { onConflict: 'user_id' }
    );
    if (settingsErr) throw settingsErr;

    // 2. Fetch existing cloud IDs so deleted tasks/logs are cleanly removed
    const [existingTasksRes, existingLogsRes] = await Promise.all([
      this.client.from('tasks').select('id').eq('user_id', this.userId),
      this.client.from('task_logs').select('id').eq('user_id', this.userId),
    ]);
    if (existingTasksRes.error) throw existingTasksRes.error;
    if (existingLogsRes.error) throw existingLogsRes.error;

    const currentTaskIds = new Set(scoped.tasks.map((t) => t.id));
    const currentLogIds = new Set(scoped.logs.map((l) => l.id));

    const taskIdsToDelete = (existingTasksRes.data ?? [])
      .map((r: { id: string }) => r.id)
      .filter((id) => !currentTaskIds.has(id));

    const logIdsToDelete = (existingLogsRes.data ?? [])
      .map((r: { id: string }) => r.id)
      .filter((id) => !currentLogIds.has(id));

    // Delete removed logs first, then tasks
    if (logIdsToDelete.length > 0) {
      const { error } = await this.client
        .from('task_logs')
        .delete()
        .eq('user_id', this.userId)
        .in('id', logIdsToDelete);
      if (error) throw error;
    }

    if (taskIdsToDelete.length > 0) {
      const { error } = await this.client
        .from('tasks')
        .delete()
        .eq('user_id', this.userId)
        .in('id', taskIdsToDelete);
      if (error) throw error;
    }

    // 3. Upsert tasks first (FK parent of task_logs)
    if (scoped.tasks.length > 0) {
      const { error } = await this.client
        .from('tasks')
        .upsert(
          scoped.tasks.map((t) => mapTaskToDb(t, this.userId)),
          { onConflict: 'user_id,id' }
        );
      if (error) throw error;
    }

    // 4. Upsert daily logs (only those referencing existing tasks)
    const validLogs = scoped.logs.filter((l) => currentTaskIds.has(l.taskId));
    if (validLogs.length > 0) {
      const { error } = await this.client
        .from('task_logs')
        .upsert(
          validLogs.map((l) => mapLogToDb(l, this.userId)),
          { onConflict: 'user_id,id' }
        );
      if (error) throw error;
    }

    this.localCache.saveState(scoped);
    return scoped;
  }
}

export const localStorageRepo = new LocalStorageRepository();

/**
 * Resolves the active repository based on `VITE_STORAGE_DRIVER` and authenticated user session.
 * Falls back cleanly to `localStorageRepo` when offline or not signed in.
 */
export function resolveActiveRepository(userId?: string | null): StorageRepository {
  if (isCloudDriverEnabled && userId) {
    const client = getSupabaseClient();
    if (client) {
      return new SupabaseStorageRepository(client, userId, localStorageRepo);
    }
  }
  return localStorageRepo;
}

export function createSupabaseRepo(userId: string): SupabaseStorageRepository | null {
  const client = getSupabaseClient();
  if (!client || !userId) return null;
  return new SupabaseStorageRepository(client, userId, localStorageRepo);
}

// Default Phase 1 / initial load repository instance
export const storageRepo: StorageRepository = localStorageRepo;
