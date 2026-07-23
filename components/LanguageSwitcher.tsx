'use client';

import { useState } from 'react';
import { Globe } from 'lucide-react';
import { useI18n, Locale } from '@/lib/i18n';

const LABELS: Record<Locale, string> = { en: 'English', fr: 'Français', ar: 'العربية' };

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm text-ink-muted hover:text-ink hover:border-signal/50 transition-colors"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Globe size={14} /> {LABELS[locale]}
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute right-0 mt-2 w-32 rounded-lg border border-border bg-elevated shadow-glow overflow-hidden z-50"
        >
          {(Object.keys(LABELS) as Locale[]).map((code) => (
            <li key={code}>
              <button
                onClick={() => { setLocale(code); setOpen(false); }}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-signal/10 transition-colors ${
                  locale === code ? 'text-signal-glow' : 'text-ink-muted'
                }`}
              >
                {LABELS[code]}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
