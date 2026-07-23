'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Megaphone, Sparkles } from 'lucide-react';
import { GameCard, GameCardData } from '@/components/GameCard';
import { Countdown } from '@/components/Countdown';
import { apiClient, formatPrice } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { mockGames, mockPreorders, mockAnnouncements } from '@/lib/mockData';

type Announcement = { id: number; title: string; body: string; created_at: string };
type Preorder = GameCardData & { preorder_release_at: string };

export default function HomePage() {
  const { t } = useI18n();
  const [featured, setFeatured] = useState<GameCardData[]>([]);
  const [latest, setLatest] = useState<GameCardData[]>([]);
  const [popular, setPopular] = useState<GameCardData[]>([]);
  const [preorders, setPreorders] = useState<Preorder[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [f, l, p, pre, ann] = await Promise.all([
          apiClient.get<{ games: GameCardData[] }>('/games/featured'),
          apiClient.get<{ games: GameCardData[] }>('/games/latest'),
          apiClient.get<{ games: GameCardData[] }>('/games/popular'),
          apiClient.get<{ games: Preorder[] }>('/games/preorders'),
          apiClient.get<{ announcements: Announcement[] }>('/admin/announcements').catch(() => ({ announcements: mockAnnouncements })),
        ]);
        setFeatured(f.games);
        setLatest(l.games);
        setPopular(p.games);
        setPreorders(pre.games);
        setAnnouncements(ann.announcements);
      } catch {
        // Backend not running yet - fall back to sample data so the UI is still browsable.
        setFeatured(mockGames.filter((g) => g.is_featured));
        setLatest(mockGames);
        setPopular([...mockGames].sort((a, b) => b.downloads_count - a.downloads_count));
        setPreorders(mockPreorders as Preorder[]);
        setAnnouncements(mockAnnouncements);
      }
    })();
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden card-grid-bg">
        <div className="absolute inset-0 bg-grid-fade pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-4 py-1.5 text-xs text-ink-muted mb-6"
          >
            <Sparkles size={13} className="text-arcane-glow" /> New releases every week
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="font-display text-4xl sm:text-6xl font-bold tracking-tight max-w-3xl mx-auto"
          >
            {t('home.hero_title')}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-5 text-ink-muted max-w-xl mx-auto"
          >
            {t('home.hero_subtitle')}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-8"
          >
            <Link
              href="/games"
              className="inline-flex items-center gap-2 bg-signal-arcane text-white font-medium px-6 py-3 rounded-xl shadow-glow hover:brightness-110 transition-all"
            >
              {t('home.browse_games')} <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20 pb-24">
        {/* ANNOUNCEMENTS */}
        {announcements.length > 0 && (
          <section>
            <SectionHeader title={t('home.announcements')} icon={<Megaphone size={16} />} />
            <div className="grid sm:grid-cols-2 gap-4">
              {announcements.map((a) => (
                <div key={a.id} className="rounded-xl border border-border bg-surface p-5 hover:border-arcane/40 transition-colors">
                  <h3 className="font-display font-semibold text-ink">{a.title}</h3>
                  <p className="mt-2 text-sm text-ink-muted">{a.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FEATURED */}
        <section>
          <SectionHeader title={t('home.featured')} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((g) => <GameCard key={g.id} game={g} />)}
          </div>
        </section>

        {/* PRE-ORDERS */}
        {preorders.length > 0 && (
          <section>
            <SectionHeader title={t('home.preorders')} />
            <div className="grid sm:grid-cols-2 gap-5">
              {preorders.map((g) => (
                <div key={g.id} className="rounded-xl border border-arcane/30 bg-surface p-5 flex flex-col sm:flex-row gap-5 items-center hover:shadow-glow-arcane transition-shadow">
                  <img src={g.cover_image_url} alt={g.title} className="w-full sm:w-32 h-32 object-cover rounded-lg bg-elevated" />
                  <div className="flex-1 text-center sm:text-left">
                    <Link href={`/games/${g.slug}`} className="font-display font-semibold text-lg hover:text-arcane-glow transition-colors">
                      {g.title}
                    </Link>
                    <p className="text-sm text-ink-muted mt-1">{g.short_description}</p>
                    <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-3">
                      <Countdown target={g.preorder_release_at} />
                      <span className="font-mono text-sm text-arcane-glow font-semibold">{formatPrice(g.price_cents || 0)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* LATEST */}
        <section>
          <SectionHeader title={t('home.latest_releases')} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {latest.map((g) => <GameCard key={g.id} game={g} />)}
          </div>
        </section>

        {/* POPULAR */}
        <section>
          <SectionHeader title={t('home.popular')} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {popular.map((g) => <GameCard key={g.id} game={g} />)}
          </div>
        </section>
      </div>
    </div>
  );
}

function SectionHeader({ title, icon }: { title: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
        {icon && <span className="text-signal-glow">{icon}</span>}
        {title}
      </h2>
      <div className="h-px flex-1 ml-6 bg-gradient-to-r from-border to-transparent hidden sm:block" />
    </div>
  );
}
