'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  { q: 'Is DAForGames free to use?', a: 'Yes — browsing, creating an account, and downloading free games is always free. Some titles are paid and show their price on the game page.' },
  { q: 'How do I pre-order a game?', a: 'Open the game page for any title marked "Coming Soon" and click Pre-order. You can cancel a pre-order any time before release from your profile.' },
  { q: 'Can I change my display language?', a: 'Yes — use the language switcher in the navigation bar, or set your preferred language from your profile page. English, Arabic, and French are supported.' },
  { q: 'How do I report a review or comment?', a: 'Click the report icon next to any review. Our moderation team reviews reports and can hide content that violates our guidelines.' },
  { q: 'I forgot my password — what do I do?', a: 'Go to the login page and click "Forgot password?" to receive a reset link by email.' },
  { q: 'How are file sizes and requirements determined?', a: 'Developers provide system requirements and file sizes when publishing a game, and update them with each new version.' },
];

export default function FaqPage() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient">Frequently Asked Questions</h1>
      <div className="mt-10 space-y-3">
        {FAQS.map((item, i) => (
          <div key={i} className="rounded-xl border border-border bg-surface overflow-hidden">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between px-5 py-4 text-left"
            >
              <span className="font-medium text-ink">{item.q}</span>
              <ChevronDown size={18} className={`text-ink-muted transition-transform ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && (
              <div className="px-5 pb-4 text-sm text-ink-muted leading-relaxed">{item.a}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
