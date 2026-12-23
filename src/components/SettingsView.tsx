import { useRef } from 'react';
import {
  Bell,
  BellOff,
  Clock,
  Cloud,
  CloudOff,
  CloudUpload,
  Database,
  Download,
  Flower2,
  Globe,
  Loader2,
  LogIn,
  LogOut,
  RefreshCw,
  Send,
  ShieldAlert,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import { LanguageSwitcher } from './LanguageSwitcher';
import type { TranslationDictionary } from '../i18n/translations';
import type { NotificationPermissionState } from '../services/notifications';
import type { Language, TulipCycleState } from '../types';

interface SettingsViewProps {
  language: Language;
  taskCount: number;
  logCount: number;
  tulipCycle: TulipCycleState;
  isSupabaseConfigured: boolean;
  isCloudActive: boolean;
  userEmail: string | null;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  needsInitialUpload: boolean;
  reminderEnabled: boolean;
  reminderTime: string;
  notificationPermission: NotificationPermissionState;
  t: TranslationDictionary;
  onLanguageChange: (lang: Language) => void;
  onToggleReminder: (enabled: boolean) => void;
  onReminderTimeChange: (time: string) => void;
  onSendTestNotification: () => void;
  onOpenAuth: () => void;
  onSyncNow: () => void;
  onUploadLocalToCloud: () => void;
  onDismissUploadPrompt: () => void;
  onRequestSignOut: () => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
  onRequestLoadDemo: () => void;
  onRequestResetAll: () => void;
}

export function SettingsView({
  language,
  taskCount,
  logCount,
  tulipCycle,
  isSupabaseConfigured,
  isCloudActive,
  userEmail,
  isSyncing,
  lastSyncedAt,
  needsInitialUpload,
  reminderEnabled,
  reminderTime,
  notificationPermission,
  t,
  onLanguageChange,
  onToggleReminder,
  onReminderTimeChange,
  onSendTestNotification,
  onOpenAuth,
  onSyncNow,
  onUploadLocalToCloud,
  onDismissUploadPrompt,
  onRequestSignOut,
  onExportJson,
  onImportJsonFile,
  onRequestLoadDemo,
  onRequestResetAll,
}: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const permissionLabel =
    notificationPermission === 'granted'
      ? t.reminders.permGranted
      : notificationPermission === 'denied'
        ? t.reminders.permDenied
        : notificationPermission === 'unsupported'
          ? t.reminders.permUnsupported
          : t.reminders.permDefault;

  const permissionBadgeClass =
    notificationPermission === 'granted'
      ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
      : notificationPermission === 'denied'
        ? 'border-rose-400/35 bg-rose-500/15 text-rose-200'
        : 'border-white/12 bg-white/[0.04] text-neutral-300';

  const formattedLastSync = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : t.auth.neverSynced;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Header summary */}
      <div>
        <h3 className="text-lg font-semibold text-white">{t.settings.title}</h3>
        <p className="mt-0.5 text-xs text-neutral-400">{t.settings.subtitle}</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl p-4">
          <span className="text-[11px] text-neutral-400">{t.settings.statsTasks}</span>
          <p className="font-num mt-1 text-2xl font-semibold text-white">{taskCount}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <span className="text-[11px] text-neutral-400">{t.settings.statsLogs}</span>
          <p className="font-num mt-1 text-2xl font-semibold text-amber-200">{logCount}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <span className="flex items-center gap-1 text-[11px] text-neutral-400">
            <Flower2 className="h-3.5 w-3.5 text-rose-400" />
            {t.settings.statsTulips}
          </span>
          <p className="font-num mt-1 text-2xl font-semibold text-rose-200">
            {tulipCycle.completedTulips}
          </p>
        </div>
      </div>

      {/* Account & Cloud Sync Card */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                isCloudActive
                  ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                  : 'border-white/12 bg-white/[0.04] text-neutral-300'
              }`}
            >
              {isCloudActive ? <Cloud className="h-4 w-4" /> : <CloudOff className="h-4 w-4" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm font-semibold text-white">{t.auth.cardTitle}</h4>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    isCloudActive
                      ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                      : isSupabaseConfigured
                        ? 'border-amber-400/30 bg-amber-500/12 text-amber-200'
                        : 'border-white/12 bg-white/[0.04] text-neutral-400'
                  }`}
                >
                  {isCloudActive
                    ? t.auth.modeCloud
                    : isSupabaseConfigured
                      ? t.auth.modeLocal
                      : t.auth.modeNotConfigured}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-neutral-400">{t.auth.cardSubtitle}</p>
            </div>
          </div>

          {!userEmail && isSupabaseConfigured && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="cursor-pointer inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-amber-300/40 bg-gradient-to-r from-amber-500/20 to-rose-500/20 px-4 py-2 text-xs font-semibold text-amber-50 transition-all hover:from-amber-500/30 hover:to-rose-500/30"
            >
              <LogIn className="h-3.5 w-3.5" />
              {t.auth.signInBtn} / {t.auth.signUpBtn}
            </button>
          )}
        </div>

        {/* One-time local -> cloud upload prompt */}
        {needsInitialUpload && userEmail && (
          <div className="mt-4 rounded-xl border border-amber-400/35 bg-amber-500/12 p-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <CloudUpload className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <div>
                  <p className="text-xs font-semibold text-amber-100">{t.auth.uploadLocalTitle}</p>
                  <p className="mt-0.5 text-[11px] text-amber-100/75">{t.auth.uploadLocalDesc}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={onDismissUploadPrompt}
                  className="cursor-pointer rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11px] text-neutral-300 hover:bg-white/10"
                >
                  {t.auth.skipUploadBtn}
                </button>
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={onUploadLocalToCloud}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-amber-300/45 bg-amber-500/25 px-3 py-1.5 text-[11px] font-semibold text-amber-50 hover:bg-amber-500/35 disabled:opacity-60"
                >
                  {isSyncing && <Loader2 className="h-3 w-3 animate-spin" />}
                  {t.auth.uploadLocalBtn}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 border-t border-white/[0.06] pt-4">
          {userEmail ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs">
                <p className="text-neutral-400">
                  {t.auth.signedInAs}:{' '}
                  <strong className="font-medium text-white">{userEmail}</strong>
                </p>
                <p className="mt-0.5 font-num text-[11px] text-neutral-500">
                  {t.auth.lastSynced}: {formattedLastSync}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={onSyncNow}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-500/25 disabled:opacity-60"
                >
                  {isSyncing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  {isSyncing ? t.auth.syncing : t.auth.syncNowBtn}
                </button>
                <button
                  type="button"
                  onClick={onRequestSignOut}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/12 px-3.5 py-2 text-xs font-semibold text-rose-100 transition-colors hover:bg-rose-500/22"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t.auth.signOutBtn}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-neutral-400">
              {isSupabaseConfigured ? t.auth.signedOutHint : t.auth.notConfiguredHint}
            </p>
          )}
        </div>
      </div>

      {/* Language & Storage Info */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-500/10 text-amber-200">
              <Globe className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">{t.settings.languageTitle}</h4>
              <p className="mt-0.5 text-xs text-neutral-400">{t.settings.languageDesc}</p>
            </div>
          </div>
          <LanguageSwitcher value={language} onChange={onLanguageChange} />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/[0.06] pt-4 sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-black/30 p-3">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <p className="text-xs font-semibold text-neutral-100">{t.settings.storageLocal}</p>
              <p className="mt-0.5 text-[11px] text-neutral-400">{t.settings.storageHint}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-black/30 p-3">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <div>
              <p className="text-xs font-semibold text-neutral-100">{t.settings.pwaReady}</p>
              <p className="mt-0.5 text-[11px] text-neutral-400">{t.garden.cycleHint}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Optional Reminders & Browser Notifications Card */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                reminderEnabled && notificationPermission === 'granted'
                  ? 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                  : 'border-white/12 bg-white/[0.04] text-neutral-300'
              }`}
            >
              {reminderEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm font-semibold text-white">{t.reminders.cardTitle}</h4>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${permissionBadgeClass}`}>
                  {t.reminders.permissionLabel}: {permissionLabel}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-neutral-400">{t.reminders.cardSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={reminderEnabled}
            onClick={() => onToggleReminder(!reminderEnabled)}
            className={`cursor-pointer relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-all ${
              reminderEnabled
                ? 'border-amber-300/50 bg-gradient-to-r from-amber-500/60 to-rose-500/55'
                : 'border-white/15 bg-white/[0.08]'
            }`}
            title={t.reminders.toggleLabel}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                reminderEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/[0.06] pt-4 sm:grid-cols-2 sm:items-end">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-neutral-300">
              <Clock className="h-3.5 w-3.5 text-amber-300" />
              {t.reminders.dailyTimeLabel}
            </label>
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => onReminderTimeChange(e.target.value)}
              disabled={notificationPermission === 'unsupported'}
              className="font-num w-full rounded-xl border border-white/12 bg-black/50 px-3.5 py-2 text-sm text-white outline-none transition-colors focus:border-amber-400/55 disabled:opacity-50"
            />
            <p className="mt-1 text-[11px] text-neutral-500">{t.reminders.dailyTimeHint}</p>
          </div>

          <div className="flex flex-col items-stretch sm:items-end">
            <button
              type="button"
              onClick={onSendTestNotification}
              className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300/35 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-500/25"
            >
              <Send className="h-3.5 w-3.5" />
              {t.reminders.testBtn}
            </button>
            <p className="mt-1 text-[11px] text-neutral-500 sm:text-right">
              {t.reminders.toggleHint}
            </p>
          </div>
        </div>

        {notificationPermission === 'denied' && (
          <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-[11px] text-rose-200">
            {t.reminders.deniedHint}
          </div>
        )}
        {notificationPermission === 'unsupported' && (
          <div className="mt-3 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2 text-[11px] text-neutral-300">
            {t.reminders.unsupportedHint}
          </div>
        )}
      </div>

      {/* JSON Backup & Restore */}
      <div className="glass-card rounded-2xl p-5">
        <h4 className="text-sm font-semibold text-white">{t.settings.backupTitle}</h4>
        <p className="mt-0.5 text-xs text-neutral-400">{t.settings.backupDesc}</p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onExportJson}
            className="cursor-pointer flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-left transition-all hover:border-emerald-400/40 hover:bg-emerald-500/10"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
              <Download className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">{t.settings.exportBtn}</p>
              <p className="mt-0.5 text-[11px] text-neutral-400">{t.settings.exportHint}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="cursor-pointer flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-left transition-all hover:border-amber-400/40 hover:bg-amber-500/10"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
              <Upload className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">{t.settings.importBtn}</p>
              <p className="mt-0.5 text-[11px] text-neutral-400">{t.settings.importHint}</p>
            </div>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportJsonFile(file);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {/* Data Reset / Demo Controls */}
      <div className="glass-card rounded-2xl border-rose-500/20 p-5">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <div>
            <h4 className="text-sm font-semibold text-white">{t.settings.dangerTitle}</h4>
            <p className="mt-0.5 text-xs text-neutral-400">{t.settings.dangerDesc}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onRequestLoadDemo}
            className="cursor-pointer flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-500/[0.07] p-4 text-left transition-all hover:border-amber-400/50 hover:bg-amber-500/15"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-200">
              <RefreshCw className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-100">{t.settings.loadDemoBtn}</p>
              <p className="mt-0.5 text-[11px] text-amber-100/65">{t.settings.loadDemoHint}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onRequestResetAll}
            className="cursor-pointer flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/[0.07] p-4 text-left transition-all hover:border-rose-400/55 hover:bg-rose-500/16"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-400/35 bg-rose-500/15 text-rose-200">
              <Trash2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-rose-100">{t.settings.resetAllBtn}</p>
              <p className="mt-0.5 text-[11px] text-rose-100/65">{t.settings.resetAllHint}</p>
            </div>
          </button>
        </div>
      </div>

      {/* Subtle Copyright Footer */}
      <footer className="pt-2 pb-4 text-center">
        <p className="text-[11px] tracking-wide text-neutral-500">
          © 2026 Siddiq Karimov
        </p>
      </footer>
    </div>
  );
}
