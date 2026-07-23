'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export function SearchBar({ initialValue = '' }: { initialValue?: string }) {
  const [value, setValue] = useState(initialValue);
  const router = useRouter();
  const { t } = useI18n();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (value.trim()) params.set('search', value.trim());
    router.push(`/games?${params.toString()}`);
  };

  return (
    <form onSubmit={submit} className="relative w-full max-w-md">
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t('nav.search_placeholder')}
        className="w-full rounded-lg border border-border bg-surface pl-9 pr-3 py-2 text-sm text-ink
                   placeholder:text-ink-faint focus:border-signal/60 outline-none transition-colors"
      />
    </form>
  );
}
