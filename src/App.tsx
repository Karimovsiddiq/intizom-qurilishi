import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Database,
  Flame,
  Flower2,
  LayoutDashboard,
  ListChecks,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { ConfirmModal } from './components/ConfirmModal';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { QuoteModal } from './components/QuoteModal';
import { SettingsView } from './components/SettingsView';
import { TaskCard } from './components/TaskCard';
import { TaskDetailPanel } from './components/TaskDetailPanel';
import { TaskModal, type TaskFormPayload } from './components/TaskModal';
import { TradingChart } from './components/TradingChart';
import { TulipGarden } from './components/TulipGarden';
import {
  buildOverallChartSeries,
  computeMoodStatus,
  computeTulipCycle,
  evaluateAllTasks,
} from './engine/disciplineEngine';
import { useShuffleBag } from './hooks/useShuffleBag';
import { TRANSLATIONS } from './i18n/translations';
import {
  getSupabaseClient,
  isCloudDriverEnabled,
  isSupabaseConfigured,
} from './lib/supabase';
import {
  createSupabaseRepo,
  localStorageRepo,
  scopeStateToUser,
} from './services/storage';
import {
  getNotificationPermission,
  playReminderChime,
  requestNotificationPermission,
  showBrowserNotification,
  startReminderScheduler,
  unlockNotificationAudio,
  type NotificationPermissionState,
} from './services/notifications';
import { addDays, formatShortDate, getWeekdayLabel, toDateKey } from './utils/date';
import type {
  Language,
  NavTab,
  PersistedState,
  QuoteItem,
  Task,
  TaskStatus,
} from './types';

function makeTaskId() {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => localStorageRepo.loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedDate, setSelectedDate] = useState<string>(() => toDateKey(new Date()));
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activeQuote, setActiveQuote] = useState<{ quote: QuoteItem; category: TaskStatus } | null>(
    null
  );
  const [confirmState, setConfirmState] = useState<
    | { type: 'demo' }
    | { type: 'resetAll' }
    | { type: 'signOut' }
    | { type: 'deleteTask'; taskId: string }
    | null
  >(null);
  const [toast, setToast] = useState<{ message: string; tone: 'emerald' | 'amber' | 'rose' } | null>(
    null
  );

  // Supabase Auth & Cloud Sync state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [needsInitialUpload, setNeedsInitialUpload] = useState(false);
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermissionState>(() => getNotificationPermission());
  const skipNextCloudPushRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  const isCloudActive = Boolean(isCloudDriverEnabled && authUser);

  const todayKey = useMemo(() => toDateKey(new Date()), []);
  const language = state.settings.language;
  const t = TRANSLATIONS[language];

  // Always persist immediately to localStorage cache (offline-first).
  useEffect(() => {
    localStorageRepo.saveState(state);
  }, [state]);

  // Listen to Supabase auth state changes (no-op when env vars are missing).
  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) return;

    let mounted = true;
    client.auth.getSession().then(({ data }) => {
      if (mounted) setAuthUser(data.session?.user ?? null);
    });

    const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setAuthUser(session?.user ?? null);
        if (!session?.user) {
          setNeedsInitialUpload(false);
          setLastSyncedAt(null);
        }
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Auto-pull cloud state when signed in & cloud driver is enabled.
  useEffect(() => {
    if (!isCloudActive || !authUser) return;
    const cloudRepo = createSupabaseRepo(authUser.id);
    if (!cloudRepo) return;

    let cancelled = false;
    setIsSyncing(true);
    cloudRepo
      .pullCloudState()
      .then(({ state: cloudState, isCloudEmpty }) => {
        if (cancelled) return;
        if (isCloudEmpty) {
          const hasLocalData =
            stateRef.current.tasks.length > 0 || stateRef.current.logs.length > 0;
          setNeedsInitialUpload(hasLocalData);
        } else if (cloudState) {
          skipNextCloudPushRef.current = true;
          setState(cloudState);
          setNeedsInitialUpload(false);
          setLastSyncedAt(new Date().toISOString());
        }
      })
      .catch(() => {
        // Offline / network error — silently stay on localStorage cache
      })
      .finally(() => {
        if (!cancelled) setIsSyncing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isCloudActive, authUser?.id]);

  // Debounced background push to Supabase when local state changes in cloud mode.
  useEffect(() => {
    if (!isCloudActive || !authUser || needsInitialUpload) return;
    if (skipNextCloudPushRef.current) {
      skipNextCloudPushRef.current = false;
      return;
    }

    const cloudRepo = createSupabaseRepo(authUser.id);
    if (!cloudRepo) return;

    const timer = window.setTimeout(() => {
      setIsSyncing(true);
      cloudRepo
        .pushCloudState(stateRef.current)
        .then(() => {
          setLastSyncedAt(new Date().toISOString());
        })
        .catch(() => {
          // Offline — local cache remains intact until next Sync Now
        })
        .finally(() => {
          setIsSyncing(false);
        });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [state, isCloudActive, authUser?.id, needsInitialUpload]);

  // Keep <html lang="..."> updated for accessibility.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const showToast = useCallback(
    (message: string, tone: 'emerald' | 'amber' | 'rose' = 'emerald') => {
      setToast({ message, tone });
    },
    []
  );

  // Lightweight 30s reminder scheduler (chime + in-app toast + browser Notification if granted).
  const tRef = useRef(t);
  tRef.current = t;
  useEffect(() => {
    if (!state.settings.reminderEnabled) return;

    return startReminderScheduler(() => {
      const current = stateRef.current;
      const dict = tRef.current;
      return {
        enabled: Boolean(current.settings.reminderEnabled),
        dailyTime: current.settings.reminderTime ?? '21:00',
        tasks: current.tasks,
        dailyTitle: dict.reminders.dailyNotifTitle,
        dailyBody: dict.reminders.dailyNotifBody,
        taskTitleBuilder: (title) => `${dict.reminders.taskNotifTitle}: ${title}`,
        taskBody: dict.reminders.taskNotifBody,
        onInAppReminder: (payload) => {
          showToast(`🔔 ${payload.title} — ${payload.body}`, 'amber');
        },
      };
    });
  }, [state.settings.reminderEnabled, state.settings.reminderTime, showToast]);

  // Auto-dismiss toast (give reminder messages slightly longer to be read comfortably).
  useEffect(() => {
    if (!toast) return;
    const ms = toast.message.startsWith('🔔') ? 5000 : 2800;
    const timer = window.setTimeout(() => setToast(null), ms);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Shuffle bag hook for non-repeating quotes.
  const handleUpdateBags = useCallback((shuffleBags: Record<string, string[]>) => {
    setState((prev) => ({ ...prev, shuffleBags }));
  }, []);

  const { drawQuote, getRemainingCount } = useShuffleBag({
    bags: state.shuffleBags,
    onUpdateBags: handleUpdateBags,
  });

  // Sort active tasks
  const tasks = useMemo(
    () => [...state.tasks].filter((tk) => !tk.archived).sort((a, b) => a.sortOrder - b.sortOrder),
    [state.tasks]
  );

  // Ensure a selected task exists for detail charts
  useEffect(() => {
    if (tasks.length === 0) {
      setSelectedTaskId(null);
      return;
    }
    if (!selectedTaskId || !tasks.some((tk) => tk.id === selectedTaskId)) {
      const qazoFirst = tasks[0];
      setSelectedTaskId(qazoFirst.id);
    }
  }, [tasks, selectedTaskId]);

  // Chronological discipline evaluation across all tasks
  const analyticsMap = useMemo(
    () => evaluateAllTasks(tasks, state.logs),
    [tasks, state.logs]
  );

  // Overall trading chart series
  const overallSeries = useMemo(
    () =>
      buildOverallChartSeries(
        tasks,
        analyticsMap,
        state.settings.timeframeDays,
        t.monthsShort,
        todayKey
      ),
    [tasks, analyticsMap, state.settings.timeframeDays, t.monthsShort, todayKey]
  );

  // Lookup logs for selectedDate
  const logsForSelectedDate = useMemo(() => {
    const map: Record<string, (typeof state.logs)[number]> = {};
    for (const log of state.logs) {
      if (log.date === selectedDate) {
        map[log.taskId] = log;
      }
    }
    return map;
  }, [state.logs, selectedDate]);

  // Summary KPIs
  const summary = useMemo(() => {
    const activeQazoTasks = tasks.filter((tk) => analyticsMap[tk.id]?.qazoActive);
    const totalIndex = tasks.reduce((acc, tk) => acc + (analyticsMap[tk.id]?.currentScore ?? 0), 0);
    const bestStreak = tasks.reduce(
      (max, tk) => Math.max(max, analyticsMap[tk.id]?.bestStreak ?? 0),
      0
    );
    const yellowPendingTotal = tasks.reduce(
      (acc, tk) => acc + (analyticsMap[tk.id]?.yellowPending ?? 0),
      0
    );
    const todayPoint = overallSeries[overallSeries.length - 1];
    const loggedOnSelected = Object.keys(logsForSelectedDate).length;
    const tulipCycle = computeTulipCycle(tasks, analyticsMap);
    const moodStatus = computeMoodStatus(tasks, analyticsMap, Object.values(logsForSelectedDate));

    return {
      activeQazoTasks,
      totalIndex,
      bestStreak,
      yellowPendingTotal,
      todayDelta: todayPoint?.delta ?? 0,
      loggedOnSelected,
      tulipCycle,
      moodStatus,
    };
  }, [tasks, analyticsMap, overallSeries, logsForSelectedDate]);

  // Quick 7-day strip centered on today ending at today
  const dateStrip = useMemo(() => {
    const arr: string[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      arr.push(addDays(todayKey, -i));
    }
    return arr;
  }, [todayKey]);

  const handleLanguageChange = (nextLang: Language) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        language: nextLang,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleChartModeChange = (chartMode: 'area' | 'candle') => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, chartMode, updatedAt: new Date().toISOString() },
    }));
  };

  const handleTimeframeChange = (timeframeDays: 7 | 14 | 30 | 90) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, timeframeDays, updatedAt: new Date().toISOString() },
    }));
  };

  const handleToggleReminder = async (enabled: boolean) => {
    unlockNotificationAudio();
    if (!enabled) {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, reminderEnabled: false, updatedAt: new Date().toISOString() },
      }));
      showToast(t.reminders.disabledToast, 'amber');
      return;
    }

    const perm = await requestNotificationPermission();
    setNotificationPermission(perm);

    // Enable reminders cleanly even if OS notification permission is denied/unsupported,
    // because the gentle Web Audio chime + in-app toast banner remain available.
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        reminderEnabled: true,
        reminderTime: prev.settings.reminderTime ?? '21:00',
        updatedAt: new Date().toISOString(),
      },
    }));

    if (perm === 'granted') {
      showToast(t.reminders.enabledToast, 'emerald');
    } else {
      showToast(
        perm === 'unsupported' ? t.reminders.unsupportedHint : t.reminders.deniedHint,
        'amber'
      );
    }
  };

  const handleReminderTimeChange = (reminderTime: string) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, reminderTime, updatedAt: new Date().toISOString() },
    }));
  };

  const handleSendTestNotification = async () => {
    unlockNotificationAudio();
    playReminderChime();

    // Always display clear in-app fallback toast banner (works even under DND / muted OS)
    showToast(`🔔 ${t.reminders.testTitle} — ${t.reminders.testBody}`, 'amber');

    const perm = await requestNotificationPermission();
    setNotificationPermission(perm);
    if (perm === 'granted') {
      await showBrowserNotification({
        title: t.reminders.testTitle,
        body: t.reminders.testBody,
        tag: `intizom-test-${Date.now()}`,
      });
    }
  };

  const handleLogStatus = (taskId: string, status: TaskStatus) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const logId = `${taskId}_${selectedDate}`;
      const existingIdx = prev.logs.findIndex((l) => l.taskId === taskId && l.date === selectedDate);
      const nextLogs = [...prev.logs];
      const nextEntry = {
        id: logId,
        user_id: prev.user_id,
        taskId,
        date: selectedDate,
        status,
        qazoRecovered: undefined,
        updatedAt: nowIso,
      };
      if (existingIdx >= 0) {
        nextLogs[existingIdx] = nextEntry;
      } else {
        nextLogs.push(nextEntry);
      }
      return { ...prev, logs: nextLogs };
    });

    if (status === 'green') showToast(`${t.statuses.green} (+1)`, 'emerald');
    else if (status === 'yellow') showToast(`${t.statuses.yellow} (0)`, 'amber');
    else showToast(`${t.statuses.red} (−1)`, 'rose');
  };

  const handleRecoverQazo = (taskId: string, count: 1 | 2) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const existingIdx = prev.logs.findIndex((l) => l.taskId === taskId && l.date === selectedDate);
      const nextLogs = [...prev.logs];
      const nextEntry = {
        id: `${taskId}_${selectedDate}`,
        user_id: prev.user_id,
        taskId,
        date: selectedDate,
        status: 'green' as const,
        qazoRecovered: count,
        updatedAt: nowIso,
      };
      if (existingIdx >= 0) {
        nextLogs[existingIdx] = nextEntry;
      } else {
        nextLogs.push(nextEntry);
      }
      return { ...prev, logs: nextLogs };
    });

    showToast(`${t.qazo.recoveredTag} (+${count})`, 'emerald');
  };

  const handleClearLog = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      logs: prev.logs.filter((l) => !(l.taskId === taskId && l.date === selectedDate)),
    }));
  };

  const handleSaveTask = (payload: TaskFormPayload) => {
    const nowIso = new Date().toISOString();
    if (editingTask) {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((tk) =>
          tk.id === editingTask.id
            ? {
                ...tk,
                title: payload.title,
                description: payload.description,
                targetLabel: payload.targetLabel,
                category: payload.category,
                icon: payload.icon,
                reminderTime: payload.reminderTime,
                updatedAt: nowIso,
              }
            : tk
        ),
      }));
      showToast(t.actions.save, 'emerald');
    } else {
      const newTask: Task = {
        id: makeTaskId(),
        user_id: state.user_id,
        title: payload.title,
        description: payload.description,
        targetLabel: payload.targetLabel,
        category: payload.category,
        icon: payload.icon,
        reminderTime: payload.reminderTime,
        sortOrder: state.tasks.length,
        createdAt: selectedDate,
        updatedAt: nowIso,
      };
      setState((prev) => ({
        ...prev,
        tasks: [...prev.tasks, newTask],
      }));
      setSelectedTaskId(newTask.id);
      showToast(t.actions.addTask, 'emerald');
    }
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId: string) => {
    setConfirmState({ type: 'deleteTask', taskId });
  };

  const handleConfirmDemo = () => {
    const seed = localStorageRepo.resetToDemo();
    const scoped = authUser ? scopeStateToUser(seed, authUser.id) : seed;
    setState(scoped);
    setSelectedDate(toDateKey(new Date()));
    setConfirmState(null);
    showToast(t.settings.loadDemoBtn, 'amber');
  };

  const handleConfirmResetAll = () => {
    const empty = localStorageRepo.resetToEmpty(state.settings);
    const scoped = authUser ? scopeStateToUser(empty, authUser.id) : empty;
    setState(scoped);
    setSelectedTaskId(null);
    setSelectedDate(toDateKey(new Date()));
    setConfirmState(null);
    showToast(t.settings.resetAllSuccess, 'rose');
  };

  const handleConfirmSignOut = async () => {
    const client = getSupabaseClient();
    setConfirmState(null);
    if (client) {
      await client.auth.signOut().catch(() => {});
    }
    setAuthUser(null);
    setNeedsInitialUpload(false);
    setLastSyncedAt(null);
    showToast(t.auth.signOutSuccess, 'amber');
  };

  const handleSyncNow = async () => {
    if (!authUser) return;
    const cloudRepo = createSupabaseRepo(authUser.id);
    if (!cloudRepo) return;

    setIsSyncing(true);
    try {
      await cloudRepo.pushCloudState(stateRef.current);
      setNeedsInitialUpload(false);
      setLastSyncedAt(new Date().toISOString());
      showToast(t.auth.syncSuccess, 'emerald');
    } catch {
      showToast(t.auth.syncError, 'rose');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleUploadLocalToCloud = async () => {
    if (!authUser) return;
    const cloudRepo = createSupabaseRepo(authUser.id);
    if (!cloudRepo) return;

    setIsSyncing(true);
    try {
      const scoped = await cloudRepo.pushCloudState(stateRef.current);
      skipNextCloudPushRef.current = true;
      setState(scoped);
      setNeedsInitialUpload(false);
      setLastSyncedAt(new Date().toISOString());
      showToast(t.auth.uploadLocalSuccess, 'emerald');
    } catch {
      showToast(t.auth.syncError, 'rose');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleConfirmDeleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((tk) => tk.id !== taskId),
      logs: prev.logs.filter((l) => l.taskId !== taskId),
    }));
    setConfirmState(null);
    showToast(t.actions.deleteTask, 'rose');
  };

  const handleImportJsonFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const imported = localStorageRepo.importJson(text);
        const scoped = authUser ? scopeStateToUser(imported, authUser.id) : imported;
        setState(scoped);
        setSelectedTaskId(scoped.tasks[0]?.id ?? null);
        setSelectedDate(toDateKey(new Date()));
        showToast(t.settings.importSuccess, 'emerald');
      } catch {
        showToast(t.settings.importError, 'rose');
      }
    };
    reader.onerror = () => {
      showToast(t.settings.importError, 'rose');
    };
    reader.readAsText(file);
  };

  const handleExportJson = () => {
    const blob = new Blob([localStorageRepo.exportJson(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `intizom-backup-${todayKey}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleRevealQuote = (category?: TaskStatus) => {
    const cat = category ?? summary.moodStatus;
    const quote = drawQuote(cat, activeQuote?.quote.id);
    setActiveQuote({ quote, category: cat });
  };

  const handleSelectTaskFromCard = (taskId: string) => {
    setSelectedTaskId(taskId);
    if (activeTab === 'dashboard') {
      setActiveTab('charts');
    }
  };

  const selectedTask = tasks.find((tk) => tk.id === selectedTaskId) ?? tasks[0] ?? null;
  const selectedAnalytics = selectedTask ? analyticsMap[selectedTask.id] : null;
  const quotePoolStats = activeQuote ? getRemainingCount(activeQuote.category) : { remaining: 0, total: 0 };

  const navItems: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'tasks', label: t.nav.tasks, icon: ListChecks },
    { id: 'charts', label: t.nav.charts, icon: BarChart3 },
    { id: 'garden', label: t.nav.garden, icon: Flower2 },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <div className="sabr-bg min-h-screen text-[#f5f3f0]">
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-white/[0.07] bg-black/45 p-5 backdrop-blur-xl lg:flex">
          <div>
            {/* Brand */}
            <div className="flex items-center gap-3 px-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-400/30 bg-gradient-to-br from-rose-500/25 via-amber-500/15 to-black shadow-[0_0_24px_-6px_rgba(244,63,94,0.5)]">
                <Flower2 className="h-5 w-5 text-rose-200" />
              </div>
              <div>
                <h1 className="text-sm font-semibold tracking-tight text-white">{t.appName}</h1>
                <p className="text-[10px] tracking-wider uppercase text-amber-200/70">{t.phaseBadge}</p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="mt-8 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`cursor-pointer flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                      active
                        ? 'border border-white/12 bg-gradient-to-r from-rose-500/16 via-amber-500/10 to-transparent text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                        : 'border border-transparent text-neutral-400 hover:bg-white/[0.04] hover:text-neutral-200'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-amber-300' : 'text-neutral-500'}`} />
                    <span>{item.label}</span>
                    {item.id === 'tasks' && summary.activeQazoTasks.length > 0 && (
                      <span className="font-num ml-auto rounded-full bg-rose-500/25 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                        {summary.activeQazoTasks.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Compact rules card */}
            <div className="mt-8 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-neutral-200">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
                {t.rules.title}
              </div>
              <ul className="space-y-1.5 text-[11px] leading-snug text-neutral-400">
                <li className="flex gap-1.5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span>{t.rules.green}</span>
                </li>
                <li className="flex gap-1.5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                  <span>{t.rules.yellow}</span>
                </li>
                <li className="flex gap-1.5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                  <span>{t.rules.red}</span>
                </li>
                <li className="flex gap-1.5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-200" />
                  <span>{t.rules.qazo}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Storage Info Footer */}
          <div className="border-t border-white/[0.07] pt-4">
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="cursor-pointer flex w-full items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 text-left transition-colors hover:border-white/15 hover:bg-white/[0.05]"
            >
              {isCloudActive ? (
                <Cloud className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              ) : (
                <Database className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              )}
              <div className="min-w-0 text-[10px] leading-relaxed text-neutral-400">
                <p className="font-semibold text-neutral-200">
                  {isCloudActive ? t.auth.modeCloud : t.auth.modeLocal}
                </p>
                <p className="truncate">
                  {authUser?.email ? authUser.email : t.settings.storageHint}
                </p>
              </div>
            </button>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header Bar */}
          <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#050505]/80 px-4 py-3 backdrop-blur-xl sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/15 lg:hidden">
                  <Flower2 className="h-4 w-4 text-rose-200" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-white sm:text-base">
                    {navItems.find((n) => n.id === activeTab)?.label ?? t.appName}
                  </h2>
                  <p className="hidden truncate text-[11px] text-neutral-400 sm:block">
                    {t.appTagline}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => handleRevealQuote()}
                  className="cursor-pointer hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-amber-100 transition-colors hover:bg-white/[0.09] sm:inline-flex"
                  title={t.garden.openQuote}
                >
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  <span>{t.garden.openQuote}</span>
                </button>

                <LanguageSwitcher value={language} onChange={handleLanguageChange} />

                <button
                  type="button"
                  onClick={() => {
                    setEditingTask(null);
                    setIsTaskModalOpen(true);
                  }}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-gradient-to-r from-amber-500/20 to-rose-500/20 px-3 py-1.5 text-[11px] font-semibold text-amber-50 transition-all hover:from-amber-500/30 hover:to-rose-500/30"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.actions.addTask}</span>
                </button>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 px-4 pt-4 pb-24 sm:px-6 sm:pt-6 lg:pb-10">
            {/* Prominent Global Qazo Alert Banner */}
            {summary.activeQazoTasks.length > 0 && activeTab !== 'garden' && activeTab !== 'settings' && (
              <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-rose-500/40 bg-gradient-to-r from-rose-500/18 via-rose-500/10 to-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-400/40 bg-rose-500/20 text-rose-200 animate-subtle-pulse">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-rose-100 sm:text-sm">
                      {t.qazo.alertBannerTitle}: {summary.activeQazoTasks.length}{' '}
                      <span className="font-normal text-rose-100/80">{t.qazo.alertBannerDesc}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-rose-200/75">
                      {summary.activeQazoTasks.map((tk) => tk.title).join(' · ')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const first = summary.activeQazoTasks[0];
                    setSelectedTaskId(first.id);
                    setActiveTab('tasks');
                  }}
                  className="cursor-pointer shrink-0 rounded-xl border border-rose-300/40 bg-rose-500/25 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500/35"
                >
                  {t.qazo.badge} →
                </button>
              </div>
            )}

            {/* Date Selector Strip (shown on Dashboard & Tasks for effortless live testing) */}
            {(activeTab === 'dashboard' || activeTab === 'tasks') && (
              <div className="mb-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-amber-300/80" />
                  <span className="text-xs font-medium text-neutral-300">
                    {formatShortDate(selectedDate, t.monthsShort)} ·{' '}
                    {getWeekdayLabel(selectedDate, t.weekdays)}
                  </span>
                  {selectedDate !== todayKey && (
                    <button
                      type="button"
                      onClick={() => setSelectedDate(todayKey)}
                      className="cursor-pointer rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-500/25"
                    >
                      {t.actions.today}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                  <button
                    type="button"
                    onClick={() => setSelectedDate((d) => addDays(d, -1))}
                    className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.03] p-1.5 text-neutral-400 hover:text-white"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  {dateStrip.map((d) => {
                    const active = d === selectedDate;
                    const isToday = d === todayKey;
                    const dayNum = Number(d.split('-')[2]);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSelectedDate(d)}
                        className={`cursor-pointer flex min-w-[44px] flex-col items-center rounded-xl border px-2 py-1 text-[10px] transition-all ${
                          active
                            ? 'border-amber-400/50 bg-gradient-to-b from-amber-500/20 to-rose-500/15 text-white'
                            : 'border-white/[0.06] bg-white/[0.02] text-neutral-400 hover:border-white/18 hover:text-neutral-200'
                        }`}
                      >
                        <span className="text-[9px] uppercase opacity-75">
                          {getWeekdayLabel(d, t.weekdays)}
                        </span>
                        <span className={`font-num text-xs font-semibold ${isToday && !active ? 'text-amber-300' : ''}`}>
                          {dayNum}
                        </span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setSelectedDate((d) => addDays(d, 1))}
                    className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.03] p-1.5 text-neutral-400 hover:text-white"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* DASHBOARD VIEW */}
            {activeTab === 'dashboard' && (
              <div className="space-y-5">
                {/* KPI Strip */}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <div className="glass-card rounded-2xl p-4">
                    <span className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                      <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                      {t.kpi.disciplineIndex}
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-num text-2xl font-semibold text-white">
                        {summary.totalIndex}
                      </span>
                      <span
                        className={`font-num text-xs font-medium ${
                          summary.todayDelta > 0
                            ? 'text-emerald-400'
                            : summary.todayDelta < 0
                              ? 'text-rose-400'
                              : 'text-amber-300'
                        }`}
                      >
                        {summary.todayDelta > 0 ? `+${summary.todayDelta}` : summary.todayDelta}
                      </span>
                    </div>
                  </div>

                  <div className="glass-card rounded-2xl p-4">
                    <span className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                      <ListChecks className="h-3.5 w-3.5 text-amber-300" />
                      {t.kpi.todayProgress}
                    </span>
                    <div className="mt-2 flex items-baseline gap-1.5">
                      <span className="font-num text-2xl font-semibold text-white">
                        {summary.loggedOnSelected}
                      </span>
                      <span className="font-num text-sm text-neutral-500">/ {tasks.length}</span>
                    </div>
                  </div>

                  <div className="glass-card rounded-2xl p-4">
                    <span className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                      <AlertTriangle
                        className={`h-3.5 w-3.5 ${
                          summary.activeQazoTasks.length > 0 ? 'text-rose-400' : 'text-neutral-500'
                        }`}
                      />
                      {t.kpi.qazoActive}
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span
                        className={`font-num text-2xl font-semibold ${
                          summary.activeQazoTasks.length > 0 ? 'text-rose-300' : 'text-emerald-300'
                        }`}
                      >
                        {summary.activeQazoTasks.length}
                      </span>
                      <span className="text-[11px] text-neutral-500">
                        {t.kpi.yellowBalance}: {summary.yellowPendingTotal}
                      </span>
                    </div>
                  </div>

                  <div className="glass-card rounded-2xl p-4">
                    <span className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                      <Flame className="h-3.5 w-3.5 text-amber-400" />
                      {t.kpi.bestStreak}
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-num text-2xl font-semibold text-amber-200">
                        {summary.bestStreak}d
                      </span>
                      <span className="text-[11px] text-neutral-500">
                        {t.garden.cycleLabel} #{summary.tulipCycle.currentTulipNumber}:{' '}
                        {summary.tulipCycle.daysInCurrentCycle}/{summary.tulipCycle.cycleLength}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Main Trading Chart + 3D Tulip Side by Side on Desktop */}
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                  <div className="xl:col-span-7">
                    <TradingChart
                      title={t.charts.overallTitle}
                      subtitle={t.charts.overallSubtitle}
                      data={overallSeries}
                      chartMode={state.settings.chartMode}
                      onChartModeChange={handleChartModeChange}
                      timeframeDays={state.settings.timeframeDays}
                      onTimeframeChange={handleTimeframeChange}
                      t={t}
                    />
                  </div>
                  <div className="xl:col-span-5">
                    <TulipGarden
                      tulipCycle={summary.tulipCycle}
                      moodStatus={summary.moodStatus}
                      t={t}
                      onRevealQuote={handleRevealQuote}
                    />
                  </div>
                </div>

                {/* Daily Check-in List */}
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-white sm:text-base">{t.tasks.title}</h3>
                      <p className="text-xs text-neutral-400">{t.tasks.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTask(null);
                        setIsTaskModalOpen(true);
                      }}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/[0.09]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {t.actions.addTask}
                    </button>
                  </div>

                  {tasks.length === 0 ? (
                    <div className="glass-card rounded-2xl p-10 text-center">
                      <p className="text-sm font-semibold text-neutral-200">{t.tasks.emptyTitle}</p>
                      <p className="mt-1 text-xs text-neutral-500">{t.tasks.emptyDesc}</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                      {tasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          analytics={analyticsMap[task.id]}
                          logForDate={logsForSelectedDate[task.id]}
                          isSelected={selectedTaskId === task.id}
                          t={t}
                          onLogStatus={handleLogStatus}
                          onRecoverQazo={handleRecoverQazo}
                          onClearLog={handleClearLog}
                          onSelect={handleSelectTaskFromCard}
                          onEdit={(tk) => {
                            setEditingTask(tk);
                            setIsTaskModalOpen(true);
                          }}
                          onDelete={handleDeleteTask}
                        />
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* TASKS VIEW */}
            {activeTab === 'tasks' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-white">{t.tasks.title}</h3>
                    <p className="text-xs text-neutral-400">{t.tasks.subtitle}</p>
                  </div>
                </div>

                {tasks.length === 0 ? (
                  <div className="glass-card rounded-2xl p-12 text-center">
                    <p className="text-sm font-semibold text-neutral-200">{t.tasks.emptyTitle}</p>
                    <p className="mt-1 text-xs text-neutral-500">{t.tasks.emptyDesc}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {tasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        analytics={analyticsMap[task.id]}
                        logForDate={logsForSelectedDate[task.id]}
                        isSelected={selectedTaskId === task.id}
                        t={t}
                        onLogStatus={handleLogStatus}
                        onRecoverQazo={handleRecoverQazo}
                        onClearLog={handleClearLog}
                        onSelect={(id) => {
                          setSelectedTaskId(id);
                          setActiveTab('charts');
                        }}
                        onEdit={(tk) => {
                          setEditingTask(tk);
                          setIsTaskModalOpen(true);
                        }}
                        onDelete={handleDeleteTask}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CHARTS ANALYTICS VIEW */}
            {activeTab === 'charts' && (
              <div className="space-y-5">
                <TradingChart
                  title={t.charts.overallTitle}
                  subtitle={t.charts.overallSubtitle}
                  data={overallSeries}
                  chartMode={state.settings.chartMode}
                  onChartModeChange={handleChartModeChange}
                  timeframeDays={state.settings.timeframeDays}
                  onTimeframeChange={handleTimeframeChange}
                  t={t}
                />

                {tasks.length > 0 && (
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="space-y-2 lg:col-span-4">
                      <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                        {t.tasks.selectTaskHint}
                      </p>
                      {tasks.map((task) => {
                        const a = analyticsMap[task.id];
                        const active = selectedTask?.id === task.id;
                        return (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => setSelectedTaskId(task.id)}
                            className={`cursor-pointer flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-all ${
                              active
                                ? 'border-amber-400/45 bg-gradient-to-r from-amber-500/15 to-rose-500/10 text-white'
                                : 'border-white/[0.07] bg-white/[0.025] text-neutral-300 hover:border-white/18'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-sm font-medium">{task.title}</span>
                                {a?.qazoActive && (
                                  <span className="rounded-full bg-rose-500/25 px-1.5 py-0.5 text-[9px] font-bold text-rose-200">
                                    QAZO
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-neutral-500">
                                {t.qazo.yellowProgress}: {a?.yellowPending ?? 0}/2 · {a?.completionRate ?? 0}%
                              </span>
                            </div>
                            <span
                              className={`font-num text-sm font-semibold ${
                                (a?.currentScore ?? 0) >= 0 ? 'text-emerald-300' : 'text-rose-300'
                              }`}
                            >
                              {(a?.currentScore ?? 0) > 0 ? `+${a.currentScore}` : a?.currentScore ?? 0}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="lg:col-span-8">
                      {selectedTask && selectedAnalytics && (
                        <TaskDetailPanel
                          task={selectedTask}
                          analytics={selectedAnalytics}
                          chartMode={state.settings.chartMode}
                          onChartModeChange={handleChartModeChange}
                          timeframeDays={state.settings.timeframeDays}
                          onTimeframeChange={handleTimeframeChange}
                          onRecoverQazo={handleRecoverQazo}
                          t={t}
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3D TULIP GARDEN VIEW */}
            {activeTab === 'garden' && (
              <div className="space-y-4">
                <TulipGarden
                  tulipCycle={summary.tulipCycle}
                  moodStatus={summary.moodStatus}
                  t={t}
                  onRevealQuote={handleRevealQuote}
                  expanded
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {(['green', 'yellow', 'red'] as const).map((cat) => {
                    const stats = getRemainingCount(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleRevealQuote(cat)}
                        className="glass-card glass-card-hover cursor-pointer rounded-2xl p-4 text-left"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              cat === 'green'
                                ? 'bg-emerald-400'
                                : cat === 'yellow'
                                  ? 'bg-amber-400'
                                  : 'bg-rose-400'
                            }`}
                          />
                          <span className="font-num text-[11px] text-neutral-500">
                            {stats.remaining}/{stats.total}
                          </span>
                        </div>
                        <p className="mt-2.5 text-sm font-semibold text-neutral-100">
                          {t.garden.quoteTitle[cat]}
                        </p>
                        <p className="mt-0.5 text-[11px] text-neutral-400">{t.garden.poolInfo}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SETTINGS VIEW */}
            {activeTab === 'settings' && (
              <SettingsView
                language={language}
                taskCount={tasks.length}
                logCount={state.logs.length}
                tulipCycle={summary.tulipCycle}
                isSupabaseConfigured={isSupabaseConfigured}
                isCloudActive={isCloudActive}
                userEmail={authUser?.email ?? null}
                isSyncing={isSyncing}
                lastSyncedAt={lastSyncedAt}
                needsInitialUpload={needsInitialUpload}
                reminderEnabled={Boolean(state.settings.reminderEnabled)}
                reminderTime={state.settings.reminderTime ?? '21:00'}
                notificationPermission={notificationPermission}
                t={t}
                onLanguageChange={handleLanguageChange}
                onToggleReminder={(enabled) => void handleToggleReminder(enabled)}
                onReminderTimeChange={handleReminderTimeChange}
                onSendTestNotification={() => void handleSendTestNotification()}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                onSyncNow={handleSyncNow}
                onUploadLocalToCloud={handleUploadLocalToCloud}
                onDismissUploadPrompt={() => setNeedsInitialUpload(false)}
                onRequestSignOut={() => setConfirmState({ type: 'signOut' })}
                onExportJson={handleExportJson}
                onImportJsonFile={handleImportJsonFile}
                onRequestLoadDemo={() => setConfirmState({ type: 'demo' })}
                onRequestResetAll={() => setConfirmState({ type: 'resetAll' })}
              />
            )}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="safe-pb fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#070709]/90 px-1.5 pt-2 backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative cursor-pointer flex flex-col items-center gap-1 rounded-xl py-2 text-[9px] font-medium transition-colors ${
                  active ? 'bg-white/[0.08] text-amber-200' : 'text-neutral-500'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="max-w-full truncate px-0.5">{item.label}</span>
                {item.id === 'tasks' && summary.activeQazoTasks.length > 0 && (
                  <span className="absolute top-1 right-2.5 h-2 w-2 rounded-full bg-rose-500" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        t={t}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(msg) => showToast(msg, 'emerald')}
      />

      <ConfirmModal
        isOpen={confirmState !== null}
        title={
          confirmState?.type === 'demo'
            ? t.settings.confirmDemoTitle
            : confirmState?.type === 'resetAll'
              ? t.settings.confirmResetTitle
              : confirmState?.type === 'signOut'
                ? t.auth.confirmSignOutTitle
                : t.settings.confirmDeleteTitle
        }
        description={
          confirmState?.type === 'demo'
            ? t.settings.confirmDemoDesc
            : confirmState?.type === 'resetAll'
              ? t.settings.confirmResetDesc
              : confirmState?.type === 'signOut'
                ? t.auth.confirmSignOutDesc
                : t.settings.confirmDeleteDesc
        }
        confirmLabel={
          confirmState?.type === 'demo'
            ? t.settings.confirmDemoAction
            : confirmState?.type === 'resetAll'
              ? t.settings.confirmResetAction
              : confirmState?.type === 'signOut'
                ? t.auth.confirmSignOutAction
                : t.settings.confirmDeleteAction
        }
        cancelLabel={t.actions.cancel}
        tone={confirmState?.type === 'demo' ? 'amber' : 'rose'}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          if (!confirmState) return;
          if (confirmState.type === 'demo') handleConfirmDemo();
          else if (confirmState.type === 'resetAll') handleConfirmResetAll();
          else if (confirmState.type === 'signOut') void handleConfirmSignOut();
          else handleConfirmDeleteTask(confirmState.taskId);
        }}
      />
      <TaskModal
        isOpen={isTaskModalOpen}
        editingTask={editingTask}
        t={t}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
      />

      <QuoteModal
        quote={activeQuote?.quote ?? null}
        category={activeQuote?.category ?? 'green'}
        language={language}
        remaining={quotePoolStats.remaining}
        total={quotePoolStats.total}
        t={t}
        onClose={() => setActiveQuote(null)}
        onNext={() => handleRevealQuote(activeQuote?.category)}
      />

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed inset-x-4 bottom-20 z-50 flex justify-center sm:inset-x-auto sm:right-4 sm:justify-end lg:bottom-6">
          <button
            type="button"
            onClick={() => setToast(null)}
            className={`animate-fade-up max-w-sm cursor-pointer rounded-2xl border px-4 py-2.5 text-left text-xs font-semibold shadow-2xl backdrop-blur-xl ${
              toast.tone === 'emerald'
                ? 'border-emerald-400/40 bg-emerald-950/92 text-emerald-100'
                : toast.tone === 'amber'
                  ? 'border-amber-400/45 bg-amber-950/92 text-amber-100'
                  : 'border-rose-400/40 bg-rose-950/92 text-rose-100'
            }`}
          >
            {toast.message}
          </button>
        </div>
      )}
    </div>
  );
}
