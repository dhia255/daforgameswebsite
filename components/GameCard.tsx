'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Download } from 'lucide-react';
import { StarRating } from './StarRating';
import { formatPrice } from '@/lib/api';

export type GameCardData = {
  id: string;
  title: string;
  slug: string;
  short_description?: string;
  cover_image_url?: string;
  price_cents?: number;
  avg_rating?: number;
  rating_count?: number;
  downloads_count?: number;
  category_name?: string;
};

export function GameCard({ game }: { game: GameCardData }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group relative rounded-xl border border-border bg-surface overflow-hidden
                 hover:border-signal/60 hover:shadow-glow transition-colors duration-300"
    >
      <Link href={`/games/${game.slug}`}>
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-elevated">
          {game.cover_image_url && (
            <Image
              src={game.cover_image_url}
              alt={game.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 25vw"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
          {game.category_name && (
            <span className="absolute top-2 left-2 text-[10px] uppercase tracking-wider bg-void/80 backdrop-blur px-2 py-1 rounded-md border border-border text-ink-muted">
              {game.category_name}
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-display font-semibold text-ink truncate group-hover:text-signal-glow transition-colors">
            {game.title}
          </h3>
          {game.short_description && (
            <p className="mt-1 text-sm text-ink-muted line-clamp-2">{game.short_description}</p>
          )}
          <div className="mt-3 flex items-center justify-between">
            {typeof game.avg_rating === 'number' && game.avg_rating > 0 ? (
              <StarRating value={game.avg_rating} count={game.rating_count} size={13} />
            ) : (
              <span className="text-xs text-ink-faint">No ratings yet</span>
            )}
            <span className="font-mono text-sm font-semibold text-arcane-glow">
              {formatPrice(game.price_cents || 0)}
            </span>
          </div>
          {typeof game.downloads_count === 'number' && (
            <div className="mt-2 flex items-center gap-1 text-[11px] text-ink-faint">
              <Download size={12} /> {game.downloads_count.toLocaleString()} downloads
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
