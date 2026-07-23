'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { GameCard, GameCardData } from '@/components/GameCard';
import { Pagination } from '@/components/Pagination';
import { apiClient } from '@/lib/api';
import { mockGames, mockCategories } from '@/lib/mockData';

type Category = { id: number; name: string; slug: string; game_count: number };

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'top_rated', label: 'Top Rated' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
];

function GamesPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [games, setGames] = useState<GameCardData[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const freeOnly = searchParams.get('freeOnly') === 'true';

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value); else params.delete(key);
    if (key !== 'page') params.delete('page');
    router.push(`/games?${params.toString()}`);
  };

  useEffect(() => {
    apiClient.get<{ categories: Category[] }>('/categories')
      .then((d) => setCategories(d.categories))
      .catch(() => setCategories(mockCategories));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (freeOnly) params.set('freeOnly', 'true');
    params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '12');

    apiClient.get<{ games: GameCardData[]; pagination: any }>(`/games?${params.toString()}`)
      .then((d) => { setGames(d.games); setPagination(d.pagination); })
      .catch(() => { setGames(mockGames); setPagination({ page: 1, totalPages: 1, total: mockGames.length }); })
      .finally(() => setLoading(false));
  }, [search, category, sort, page, freeOnly]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-display text-3xl font-bold mb-2">Browse Games</h1>
      <p className="text-ink-muted mb-8">
        {pagination.total} {pagination.total === 1 ? 'game' : 'games'} found{search ? ` for "${search}"` : ''}
      </p>

      <div className="grid lg:grid-cols-[240px_1fr] gap-8">
        {/* FILTERS SIDEBAR */}
        <aside className="space-y-6">
          <div>
            <h3 className="text-xs uppercase tracking-wider text-ink-faint mb-3">Categories</h3>
            <ul className="space-y-1">
              <li>
                <button
                  onClick={() => updateParam('category', null)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${!category ? 'bg-signal/10 text-signal-glow' : 'text-ink-muted hover:text-ink'}`}
                >
                  All Categories
                </button>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <button
                    onClick={() => updateParam('category', c.slug)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-sm flex justify-between transition-colors ${category === c.slug ? 'bg-signal/10 text-signal-glow' : 'text-ink-muted hover:text-ink'}`}
                  >
                    <span>{c.name}</span>
                    <span className="font-mono text-xs text-ink-faint">{c.game_count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-wider text-ink-faint mb-3">Price</h3>
            <label className="flex items-center gap-2 text-sm text-ink-muted cursor-pointer">
              <input
                type="checkbox"
                checked={freeOnly}
                onChange={(e) => updateParam('freeOnly', e.target.checked ? 'true' : null)}
                className="rounded border-border accent-signal"
              />
              Free games only
            </label>
          </div>
        </aside>

        {/* RESULTS */}
        <div>
          <div className="flex justify-end mb-6">
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-signal/60"
            >
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-[16/9] rounded-xl bg-surface animate-pulse" />
              ))}
            </div>
          ) : games.length === 0 ? (
            <div className="text-center py-24 text-ink-muted">
              No games match your filters. Try adjusting your search.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {games.map((g) => <GameCard key={g.id} game={g} />)}
            </div>
          )}

          <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={(p) => updateParam('page', String(p))} />
        </div>
      </div>
    </div>
  );
}

export default function GamesPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-ink-muted">Loading...</div>}>
      <GamesPageInner />
    </Suspense>
  );
}
