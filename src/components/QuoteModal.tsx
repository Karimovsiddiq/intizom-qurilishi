import { RefreshCw, Sparkles, X } from 'lucide-react';
import type { TranslationDictionary } from '../i18n/translations';
import type { Language, QuoteItem, TaskStatus } from '../types';

interface QuoteModalProps {
  quote: QuoteItem | null;
  category: TaskStatus;
  language: Language;
  remaining: number;
  total: number;
  t: TranslationDictionary;
  onClose: () => void;
  onNext: () => void;
}

const ACCENT: Record<TaskStatus, { badge: string; glow: string; border: string }> = {
  green: {
    badge: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
    glow: 'from-emerald-500/20 via-amber-400/5 to-transparent',
    border: 'border-emerald-400/25',
  },
  yellow: {
    badge: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
    glow: 'from-amber-500/22 via-rose-500/8 to-transparent',
    border: 'border-amber-400/25',
  },
  red: {
    badge: 'border-rose-400/35 bg-rose-500/15 text-rose-200',
    glow: 'from-rose-500/25 via-amber-500/8 to-transparent',
    border: 'border-rose-400/25',
  },
};

export function QuoteModal({
  quote,
  category,
  language,
  remaining,
  total,
  t,
  onClose,
  onNext,
}: QuoteModalProps) {
  if (!quote) return null;
  const accent = ACCENT[category];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className={`animate-fade-up relative w-full max-w-lg overflow-hidden rounded-3xl border ${accent.border} bg-[#09090b]/95 p-6 shadow-2xl sm:p-8`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b ${accent.glow}`} />

        <div className="relative flex items-center justify-between">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${accent.badge}`}
          >
            <Sparkles className="h-3 w-3" />
            {t.garden.quoteTitle[category]}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <blockquote className="font-display relative mt-7 text-center text-2xl leading-relaxed font-medium italic text-[#f8f4ef] sm:text-[28px]">
          “{quote.text[language]}”
        </blockquote>

        {quote.author && (
          <p className="relative mt-4 text-center text-xs tracking-widest uppercase text-amber-200/70">
            — {quote.author[language]}
          </p>
        )}

        <div className="relative mt-8 flex items-center justify-between border-t border-white/[0.08] pt-4">
          <span className="font-num text-[11px] text-neutral-400">
            {t.garden.poolInfo}: {remaining}/{total}
          </span>
          <button
            type="button"
            onClick={onNext}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-neutral-100 transition-colors hover:bg-white/[0.12]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t.actions.newQuote}
          </button>
        </div>
      </div>
    </div>
  );
}
