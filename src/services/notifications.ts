import { toDateKey } from '../utils/date';
import type { Task } from '../types';

export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

const LAST_SENT_STORAGE_KEY = 'intizom_reminders_last_sent_v1';
const CHECK_INTERVAL_MS = 30_000;

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtor();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Unlocks the Web Audio API context safely inside a user gesture handler.
 * Never throws if autoplay is restricted or AudioContext is unsupported.
 */
export function unlockNotificationAudio(): void {
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  } catch {
    // Ignore autoplay or environment restrictions
  }
}

/**
 * Plays a gentle, soft two-note Web Audio chime ("ding") with zero external audio files.
 * Wrapped safely in try/catch to respect browser autoplay policies cleanly.
 */
export function playReminderChime(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    const scheduleTone = (
      frequency: number,
      startOffset: number,
      duration: number,
      peakGain: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, now + startOffset);

      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    // Soft warm harmonic chime: E5 -> B5
    scheduleTone(659.25, 0, 0.42, 0.085);
    scheduleTone(987.77, 0.11, 0.52, 0.055);
  } catch {
    // Never break reminder flow if browser blocks audio playback
  }
}

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermissionState {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (!isNotificationSupported()) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function getCurrentHHMM(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function readLastSentMap(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(LAST_SENT_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function markSentToday(reminderKey: string, dateKey: string): void {
  try {
    const map = readLastSentMap();
    map[reminderKey] = dateKey;
    window.localStorage.setItem(LAST_SENT_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function wasSentToday(reminderKey: string, dateKey: string): boolean {
  const map = readLastSentMap();
  return map[reminderKey] === dateKey;
}

export interface NotificationPayload {
  title: string;
  body: string;
  tag: string;
}

/**
 * Safely displays a browser notification using Service Worker registration when available
 * (better mobile/PWA support) with fallback to `new Notification(...)`.
 */
export async function showBrowserNotification(payload: NotificationPayload): Promise<boolean> {
  if (!isNotificationSupported() || Notification.permission !== 'granted') return false;

  const options: NotificationOptions = {
    body: payload.body,
    tag: payload.tag,
    icon: '/icons/icon.svg',
    badge: '/icons/icon.svg',
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(payload.title, options);
        return true;
      }
    }
  } catch {
    // Fall back to direct Notification constructor
  }

  try {
    new Notification(payload.title, options);
    return true;
  } catch {
    return false;
  }
}

export interface ReminderCheckConfig {
  enabled: boolean;
  dailyTime: string; // HH:mm
  tasks: Task[];
  dailyTitle: string;
  dailyBody: string;
  taskTitleBuilder: (taskTitle: string) => string;
  taskBody: string;
  onInAppReminder?: (payload: NotificationPayload) => void;
}

async function dispatchReminder(
  payload: NotificationPayload,
  onInAppReminder?: (payload: NotificationPayload) => void
): Promise<boolean> {
  // Always play gentle chime and trigger in-app fallback toast so reminders stay visible
  // even when Windows Do Not Disturb or OS notifications are muted.
  playReminderChime();
  onInAppReminder?.(payload);

  // Also attempt OS/browser notification if permission is granted.
  await showBrowserNotification(payload);
  return true;
}

/**
 * Checks once whether the daily reminder or any per-task reminder matches the current HH:mm
 * and hasn't already fired today. Returns the number of reminders dispatched.
 */
export async function evaluateAndSendDueReminders(config: ReminderCheckConfig): Promise<number> {
  if (!config.enabled) return 0;

  const now = new Date();
  const dateKey = toDateKey(now);
  const hhmm = getCurrentHHMM(now);
  let sentCount = 0;

  // 1. Daily check-in reminder
  if (config.dailyTime && config.dailyTime === hhmm) {
    const key = 'daily-checkin';
    if (!wasSentToday(key, dateKey)) {
      await dispatchReminder(
        {
          title: config.dailyTitle,
          body: config.dailyBody,
          tag: `intizom-daily-${dateKey}`,
        },
        config.onInAppReminder
      );
      markSentToday(key, dateKey);
      sentCount += 1;
    }
  }

  // 2. Per-task reminders
  for (const task of config.tasks) {
    if (!task.reminderTime || task.archived) continue;
    if (task.reminderTime !== hhmm) continue;
    const key = `task-${task.id}`;
    if (!wasSentToday(key, dateKey)) {
      await dispatchReminder(
        {
          title: config.taskTitleBuilder(task.title),
          body: task.targetLabel ? `${config.taskBody} · ${task.targetLabel}` : config.taskBody,
          tag: `intizom-task-${task.id}-${dateKey}`,
        },
        config.onInAppReminder
      );
      markSentToday(key, dateKey);
      sentCount += 1;
    }
  }

  return sentCount;
}

/**
 * Starts a lightweight 30-second client-side interval checker and returns a cleanup function.
 */
export function startReminderScheduler(getConfig: () => ReminderCheckConfig): () => void {
  const tick = () => {
    void evaluateAndSendDueReminders(getConfig());
  };
  tick();
  const intervalId = window.setInterval(tick, CHECK_INTERVAL_MS);
  return () => window.clearInterval(intervalId);
}
