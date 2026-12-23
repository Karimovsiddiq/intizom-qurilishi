import type { Language } from '../types';

const LANGS: { code: Language; label: string }[] = [
  { code: 'uz', label: 'UZ' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
];

interface LanguageSwitcherProps {
  value: Language;
  onChange: (lang: Language) => void;
}

export function LanguageSwitcher({ value, onChange }: LanguageSwitcherProps) {
  return (
    <div
      className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5 backdrop-blur-md"
      role="group"
      aria-label="Language switcher"
    >
      {LANGS.map((item) => {
        const active = value === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => onChange(item.code)}
            className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wider transition-all ${
              active
                ? 'bg-gradient-to-b from-amber-400/25 to-rose-500/20 text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                : 'text-neutral-400 hover:text-neutral-100'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
