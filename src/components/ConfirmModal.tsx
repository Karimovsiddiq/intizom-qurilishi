import { AlertTriangle, RefreshCw, Trash2, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  tone?: 'amber' | 'rose';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = 'rose',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const isAmber = tone === 'amber';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`animate-fade-up relative w-full max-w-md overflow-hidden rounded-3xl border bg-[#0c0c10]/95 p-6 shadow-2xl ${
          isAmber ? 'border-amber-400/35' : 'border-rose-500/40'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b to-transparent ${
            isAmber ? 'from-amber-500/18' : 'from-rose-500/20'
          }`}
        />

        <div className="relative flex items-start justify-between gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
              isAmber
                ? 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                : 'border-rose-400/35 bg-rose-500/15 text-rose-200'
            }`}
          >
            {isAmber ? <RefreshCw className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-full p-1.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="relative mt-4 text-base font-semibold text-white">{title}</h3>
        <p className="relative mt-1.5 text-sm leading-relaxed text-neutral-300">{description}</p>

        <div className="relative mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-neutral-200 transition-colors hover:bg-white/[0.1]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all ${
              isAmber
                ? 'border-amber-300/45 bg-amber-500/25 text-amber-50 hover:bg-amber-500/35'
                : 'border-rose-400/45 bg-rose-500/25 text-rose-50 hover:bg-rose-500/35'
            }`}
          >
            {isAmber ? <RefreshCw className="h-3.5 w-3.5" /> : <Trash2 className="h-3.5 w-3.5" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
