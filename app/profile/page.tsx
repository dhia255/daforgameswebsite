'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, Bookmark, Download, Upload, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { apiClient, formatPrice } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

type GameLite = { id: string; title: string; slug: string; cover_image_url?: string; price_cents?: number };

const TABS = [
  { key: 'wishlist', label: 'Wishlist', icon: Bookmark },
  { key: 'favorites', label: 'Favorites', icon: Heart },
  { key: 'downloads', label: 'Download History', icon: Download },
] as const;

export default function ProfilePage() {
  const { user, loading, accessToken, refreshUser } = useAuth();
  const router = useRouter();
  const { setLocale, locale } = useI18n();

  const [tab, setTab] = useState<typeof TABS[number]['key']>('wishlist');
  const [wishlist, setWishlist] = useState<GameLite[]>([]);
  const [favorites, setFavorites] = useState<GameLite[]>([]);
  const [downloads, setDownloads] = useState<(GameLite & { downloaded_at: string })[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    apiClient.get<{ wishlist: GameLite[] }>('/users/me/wishlist', accessToken).then((d) => setWishlist(d.wishlist)).catch(() => {});
    apiClient.get<{ favorites: GameLite[] }>('/users/me/favorites', accessToken).then((d) => setFavorites(d.favorites)).catch(() => {});
    apiClient.get<{ downloads: any[] }>('/users/me/downloads', accessToken).then((d) => setDownloads(d.downloads)).catch(() => {});
  }, [user, accessToken]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('avatar', file);
      await apiClient.upload('/users/me/avatar', form, accessToken);
      await refreshUser();
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  if (!user) return null;

  const lists: Record<string, GameLite[]> = { wishlist, favorites, downloads };
  const activeList = lists[tab] || [];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
      {/* PROFILE HEADER */}
      <div className="flex flex-col sm:flex-row items-center gap-6 rounded-2xl border border-border bg-surface p-6 mb-10">
        <div className="relative">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-elevated border-2 border-signal/40 flex items-center justify-center">
            {user.avatar_url ? (
              <Image src={user.avatar_url} alt={user.username} width={80} height={80} className="object-cover" />
            ) : (
              <UserIcon size={32} className="text-ink-faint" />
            )}
          </div>
          <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-signal-arcane flex items-center justify-center cursor-pointer shadow-glow">
            <Upload size={13} className="text-white" />
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} disabled={uploading} />
          </label>
        </div>
        <div className="text-center sm:text-left flex-1">
          <h1 className="font-display text-2xl font-bold">{user.username}</h1>
          <p className="text-ink-muted text-sm mt-1">{user.email}</p>
          <span className="inline-block mt-2 text-[10px] uppercase tracking-wider bg-elevated px-2 py-1 rounded-md text-arcane-glow border border-border">
            {user.role}
          </span>
        </div>
        <div>
          <label className="block text-xs text-ink-muted mb-1.5">Language</label>
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as any)}
            className="rounded-lg border border-border bg-void px-3 py-2 text-sm outline-none focus:border-signal"
          >
            <option value="en">English</option>
            <option value="fr">Français</option>
            <option value="ar">العربية</option>
          </select>
        </div>
      </div>

      {/* TABS */}
      <div className="flex gap-2 border-b border-border mb-8">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors
              ${tab === key ? 'border-signal text-signal-glow' : 'border-transparent text-ink-muted hover:text-ink'}`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {activeList.length === 0 ? (
        <p className="text-ink-muted text-center py-16">Nothing here yet — browse the catalog to add games.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeList.map((g) => (
            <Link
              key={g.id}
              href={`/games/${g.slug}`}
              className="flex items-center gap-4 rounded-xl border border-border bg-surface p-3 hover:border-signal/50 transition-colors"
            >
              <div className="relative w-20 h-14 rounded-lg overflow-hidden bg-elevated flex-shrink-0">
                {g.cover_image_url && <Image src={g.cover_image_url} alt={g.title} fill className="object-cover" />}
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm truncate">{g.title}</p>
                {'downloaded_at' in g && (
                  <p className="text-xs text-ink-faint mt-0.5">
                    {new Date((g as any).downloaded_at).toLocaleDateString()}
                  </p>
                )}
                {typeof g.price_cents === 'number' && !('downloaded_at' in g) && (
                  <p className="text-xs text-arcane-glow font-mono mt-0.5">{formatPrice(g.price_cents)}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
