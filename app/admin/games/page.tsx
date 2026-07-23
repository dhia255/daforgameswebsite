'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Eye, EyeOff, Trash2, Search } from 'lucide-react';
import { apiClient, formatPrice } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type AdminGame = {
  id: string; title: string; slug: string; status: string;
  price_cents: number; downloads_count: number; avg_rating: number; cover_image_url?: string;
};

export default function AdminGamesPage() {
  const { accessToken } = useAuth();
  const [games, setGames] = useState<AdminGame[]>([]);
  const [statusFilter, setStatusFilter] = useState('published');
  const [search, setSearch] = useState('');

  const load = () => {
    const params = new URLSearchParams({ status: statusFilter, limit: '50' });
    if (search) params.set('search', search);
    apiClient.get<{ games: AdminGame[] }>(`/games?${params.toString()}`, accessToken)
      .then((d) => setGames(d.games))
      .catch(() => setGames([]));
  };

  useEffect(load, [accessToken, statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleStatus = async (game: AdminGame) => {
    const next = game.status === 'published' ? 'unpublished' : 'published';
    await apiClient.patch(`/games/${game.id}/status`, { status: next }, accessToken);
    load();
  };

  const remove = async (game: AdminGame) => {
    if (!confirm(`Delete "${game.title}"? This cannot be undone.`)) return;
    await apiClient.delete(`/games/${game.id}`, accessToken);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Games</h1>
          <p className="text-ink-muted text-sm mt-1">Manage listings, visibility, and media.</p>
        </div>
        <Link
          href="/admin/games/new"
          className="flex items-center gap-2 bg-signal-arcane text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-glow hover:brightness-110 transition-all"
        >
          <Plus size={16} /> Add Game
        </Link>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            placeholder="Search games..."
            className="w-full rounded-lg border border-border bg-surface pl-9 pr-3 py-2 text-sm outline-none focus:border-signal"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-signal"
        >
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="unpublished">Unpublished</option>
        </select>
      </div>

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-elevated text-ink-faint text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-5 py-3 font-medium">Game</th>
              <th className="text-left px-5 py-3 font-medium">Price</th>
              <th className="text-left px-5 py-3 font-medium">Rating</th>
              <th className="text-left px-5 py-3 font-medium">Downloads</th>
              <th className="text-right px-5 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {games.map((g) => (
              <tr key={g.id} className="border-t border-border hover:bg-elevated/40">
                <td className="px-5 py-3 font-medium">{g.title}</td>
                <td className="px-5 py-3 font-mono text-ink-muted">{formatPrice(g.price_cents)}</td>
                <td className="px-5 py-3 font-mono text-ink-muted">{g.avg_rating?.toFixed(1) ?? '—'}</td>
                <td className="px-5 py-3 font-mono text-ink-muted">{g.downloads_count?.toLocaleString()}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => toggleStatus(g)} title="Toggle publish state" className="p-2 rounded-lg hover:bg-void text-ink-muted hover:text-signal-glow">
                      {g.status === 'published' ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                    <button onClick={() => remove(g)} title="Delete" className="p-2 rounded-lg hover:bg-void text-ink-muted hover:text-danger">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {games.length === 0 && (
              <tr><td colSpan={5} className="text-center py-12 text-ink-muted">No games found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
