import { useState, type FormEvent } from 'react';
import { Cloud, Loader2, Lock, Mail, X } from 'lucide-react';
import { getSupabaseClient } from '../lib/supabase';
import type { TranslationDictionary } from '../i18n/translations';

interface AuthModalProps {
  isOpen: boolean;
  t: TranslationDictionary;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function AuthModal({ isOpen, t, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetFeedback = () => {
    setError(null);
    setInfo(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    resetFeedback();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError(t.auth.validationEmail);
      return;
    }
    if (password.length < 6) {
      setError(t.auth.validationPassword);
      return;
    }

    const client = getSupabaseClient();
    if (!client) {
      setError(t.auth.notConfiguredHint);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        const { error: authErr } = await client.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (authErr) throw authErr;
        onSuccess(t.auth.signInSuccess);
        setPassword('');
        onClose();
      } else {
        const { data, error: authErr } = await client.auth.signUp({
          email: trimmedEmail,
          password,
        });
        if (authErr) throw authErr;
        if (data.session) {
          onSuccess(t.auth.signUpSuccess);
          setPassword('');
          onClose();
        } else {
          setInfo(t.auth.signUpConfirmEmail);
          setPassword('');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.auth.syncError;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="animate-fade-up relative w-full max-w-md overflow-hidden rounded-3xl border border-white/12 bg-[#0b0b0f]/95 p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-amber-500/18 via-rose-500/8 to-transparent" />

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-500/20 to-rose-500/15 text-amber-200">
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                {mode === 'signin' ? t.auth.modalTitleSignIn : t.auth.modalTitleSignUp}
              </h3>
              <p className="text-[11px] text-neutral-400">{t.auth.modalSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="relative mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-300">
              {t.auth.emailLabel}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.auth.emailPlaceholder}
                className="w-full rounded-xl border border-white/12 bg-black/50 py-2.5 pr-3.5 pl-10 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-amber-400/55"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-300">
              {t.auth.passwordLabel}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                type="password"
                required
                minLength={6}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                className="w-full rounded-xl border border-white/12 bg-black/50 py-2.5 pr-3.5 pl-10 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-amber-400/55"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          {info && (
            <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-3.5 py-2.5 text-xs text-emerald-100">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/40 bg-gradient-to-r from-amber-500/25 via-rose-500/25 to-amber-500/25 py-2.5 text-xs font-semibold text-amber-50 transition-all hover:from-amber-500/35 hover:to-rose-500/35 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {mode === 'signin' ? t.auth.signInBtn : t.auth.signUpBtn}
          </button>
        </form>

        <div className="relative mt-5 border-t border-white/[0.08] pt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setMode((prev) => (prev === 'signin' ? 'signup' : 'signin'));
              resetFeedback();
            }}
            className="cursor-pointer text-xs font-medium text-amber-200/85 transition-colors hover:text-amber-100"
          >
            {mode === 'signin' ? t.auth.switchToSignUp : t.auth.switchToSignIn}
          </button>
        </div>
      </div>
    </div>
  );
}
