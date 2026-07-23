'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Gamepad2, Sword, Shield, Compass, Settings, Sparkles, Users, Ghost, LucideIcon } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { mockCategories } from '@/lib/mockData';

type Category = { id: number; name: string; slug: string; icon: string; game_count: number };

const ICONS: Record<string, LucideIcon> = {
  'gamepad-2': Gamepad2, sword: Sword, 'chess-knight': Shield, compass: Compass,
  settings: Settings, sparkles: Sparkles, users: Users, ghost: Ghost,
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    apiClient.get<{ categories: Category[] }>('/categories')
      .then((d) => setCategories(d.categories))
      .catch(() => setCategories(mockCategories as Category[]));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient">Categories</h1>
      <p className="text-ink-muted mt-3">Browse the catalog by genre.</p>

      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {categories.map((c) => {
          const Icon = ICONS[c.icon] || Gamepad2;
          return (
            <Link
              key={c.slug}
              href={`/games?category=${c.slug}`}
              className="rounded-2xl border border-border bg-surface p-6 hover:border-signal/50 hover:shadow-glow transition-all group"
            >
              <div className="w-11 h-11 rounded-xl bg-signal/10 border border-signal/20 flex items-center justify-center text-signal-glow group-hover:bg-signal-arcane group-hover:text-white transition-colors">
                <Icon size={20} />
              </div>
              <h3 className="font-display font-semibold mt-4">{c.name}</h3>
              <p className="text-xs text-ink-faint mt-1 font-mono">{c.game_count} games</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
