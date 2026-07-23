'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Download, Heart, BookmarkPlus, Calendar, HardDrive, Tag as TagIcon, Flag } from 'lucide-react';
import { StarRating } from '@/components/StarRating';
import { Countdown } from '@/components/Countdown';
import { apiClient, formatFileSize, formatPrice } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type GameDetail = {
  id: string; title: string; short_description: string; description: string;
  cover_image_url: string; banner_image_url: string; trailer_url: string;
  version: string; file_size_mb: number; price_cents: number;
  min_requirements: Record<string, string>; rec_requirements: Record<string, string>;
  screenshots: string[]; tags: { name: string; slug: string }[];
  changelog: { version: string; notes: string; released_at: string }[];
  developer_name: string; developer_website: string; developer_description: string;
  category_name: string; avg_rating: number; rating_count: number;
  is_preorder: boolean; preorder_release_at: string; release_date: string;
};

type Review = { id: string; rating: number; comment: string; username: string; avatar_url: string; created_at: string };

export default function GameDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { user, accessToken } = useAuth();

  const [game, setGame] = useState<GameDetail | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeShot, setActiveShot] = useState(0);
  const [myRating, setMyRating] = useState(0);
  const [myComment, setMyComment] = useState('');
  const [notFound, setNotFoundState] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [preordered, setPreordered] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    apiClient.get<{ game: GameDetail }>(`/games/${slug}`)
      .then((d) => setGame(d.game))
      .catch(() => setNotFoundState(true));
  }, [slug]);

  useEffect(() => {
    if (!game) return;
    apiClient.get<{ reviews: Review[] }>(`/games/${game.id}/reviews`).then((d) => setReviews(d.reviews)).catch(() => {});
  }, [game]);

  if (notFound) {
    return <div className="py-24 text-center text-ink-muted">Game not found.</div>;
  }
  if (!game) {
    return <div className="py-24 text-center text-ink-muted">Loading...</div>;
  }

  const handleDownload = async () => {
    const data = await apiClient.post<{ downloadUrl: string }>(`/games/${game.id}/download`, undefined, accessToken);
    window.location.href = data.downloadUrl;
  };

  const submitReview = async () => {
    if (!myRating) return;
    await apiClient.post(`/games/${game.id}/reviews`, { rating: myRating, comment: myComment }, accessToken);
    const d = await apiClient.get<{ reviews: Review[] }>(`/games/${game.id}/reviews`);
    setReviews(d.reviews);
    setMyComment('');
    setMyRating(0);
  };

  const flash = (msg: string) => { setActionMsg(msg); setTimeout(() => setActionMsg(''), 2000); };

  const toggleWishlist = async () => {
    if (!user) { flash('Log in to use your wishlist.'); return; }
    if (wishlisted) {
      await apiClient.delete(`/users/me/wishlist/${game.id}`, accessToken);
    } else {
      await apiClient.post(`/users/me/wishlist/${game.id}`, undefined, accessToken);
    }
    setWishlisted((v) => !v);
  };

  const toggleFavorite = async () => {
    if (!user) { flash('Log in to save favorites.'); return; }
    if (favorited) {
      await apiClient.delete(`/users/me/favorites/${game.id}`, accessToken);
    } else {
      await apiClient.post(`/users/me/favorites/${game.id}`, undefined, accessToken);
    }
    setFavorited((v) => !v);
  };

  const handlePreorder = async () => {
    if (!user) { flash('Log in to pre-order.'); return; }
    await apiClient.post(`/preorders/${game.id}`, undefined, accessToken);
    setPreordered(true);
    flash('Pre-order confirmed!');
  };

  const reportReview = async (reviewId: string) => {
    if (!user) { flash('Log in to report reviews.'); return; }
    const reason = window.prompt('Why are you reporting this review?');
    if (!reason) return;
    await apiClient.post(`/reviews/${reviewId}/report`, { reason }, accessToken);
    flash('Review reported. Our moderators will take a look.');
  };

  return (
    <div>
      {/* BANNER */}
      <div className="relative h-72 sm:h-96 w-full overflow-hidden bg-elevated">
        {game.banner_image_url && (
          <img src={game.banner_image_url} alt="" className="w-full h-full object-cover opacity-60" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-void via-void/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-8">
          <span className="text-xs uppercase tracking-wider text-signal-glow">{game.category_name}</span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold mt-1">{game.title}</h1>
          <p className="text-ink-muted mt-2 max-w-2xl">{game.short_description}</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-[1fr_320px] gap-10">
        {/* MAIN CONTENT */}
        <div className="space-y-10 min-w-0">
          {/* Screenshots / trailer gallery */}
          <section>
            <div className="rounded-xl overflow-hidden border border-border bg-elevated aspect-video">
              {activeShot === -1 && game.trailer_url ? (
                <video src={game.trailer_url} controls className="w-full h-full object-cover" />
              ) : (
                <img src={game.screenshots[activeShot]} alt="" className="w-full h-full object-cover" />
              )}
            </div>
            <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
              {game.trailer_url && (
                <button
                  onClick={() => setActiveShot(-1)}
                  className={`shrink-0 h-16 w-28 rounded-lg border-2 flex items-center justify-center text-xs font-medium ${activeShot === -1 ? 'border-signal' : 'border-border'} bg-void text-ink-muted`}
                >
                  ▶ Trailer
                </button>
              )}
              {game.screenshots.map((s, i) => (
                <button
                  key={s}
                  onClick={() => setActiveShot(i)}
                  className={`shrink-0 h-16 w-28 rounded-lg overflow-hidden border-2 ${activeShot === i ? 'border-signal' : 'border-border'}`}
                >
                  <img src={s} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </section>

          {/* Description */}
          <section>
            <h2 className="font-display text-xl font-semibold mb-3">About this game</h2>
            <p className="text-ink-muted leading-relaxed whitespace-pre-line">{game.description}</p>
            {game.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {game.tags.map((tag) => (
                  <span key={tag.slug} className="inline-flex items-center gap-1 text-xs rounded-full border border-border px-3 py-1 text-ink-muted">
                    <TagIcon size={11} /> {tag.name}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* System requirements */}
          <section>
            <h2 className="font-display text-xl font-semibold mb-4">System Requirements</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <RequirementsCard title="Minimum" reqs={game.min_requirements} />
              <RequirementsCard title="Recommended" reqs={game.rec_requirements} />
            </div>
          </section>

          {/* Changelog */}
          {game.changelog?.length > 0 && (
            <section>
              <h2 className="font-display text-xl font-semibold mb-4">Changelog</h2>
              <div className="space-y-4">
                {game.changelog.map((c) => (
                  <div key={c.version} className="rounded-lg border border-border p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm text-signal-glow">v{c.version}</span>
                      <span className="text-xs text-ink-faint">{new Date(c.released_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-ink-muted mt-2">{c.notes}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Developer */}
          <section className="rounded-xl border border-border p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-elevated flex items-center justify-center text-ink-muted font-display font-bold">
              {game.developer_name?.[0]}
            </div>
            <div>
              <div className="font-semibold">{game.developer_name}</div>
              <p className="text-sm text-ink-muted">{game.developer_description}</p>
            </div>
          </section>

          {/* Reviews */}
          <section>
            <h2 className="font-display text-xl font-semibold mb-4">
              Reviews <span className="text-ink-muted font-normal text-base">({game.rating_count})</span>
            </h2>
            {user && (
              <div className="rounded-xl border border-border p-5 mb-6">
                <p className="text-sm text-ink-muted mb-2">Your rating</p>
                <StarRating value={myRating} interactive size={22} onChange={setMyRating} />
                <textarea
                  value={myComment}
                  onChange={(e) => setMyComment(e.target.value)}
                  placeholder="Share your thoughts (optional)"
                  className="w-full mt-3 rounded-lg border border-border bg-void px-3 py-2 text-sm outline-none focus:border-signal/60"
                  rows={3}
                />
                <button
                  onClick={submitReview}
                  className="mt-2 bg-signal-arcane text-white text-sm font-medium px-4 py-2 rounded-lg hover:brightness-110 transition-all"
                >
                  Submit Review
                </button>
              </div>
            )}
            <div className="space-y-5">
              {reviews.map((r) => (
                <div key={r.id} className="border-b border-border pb-5">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{r.username}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-ink-faint">{new Date(r.created_at).toLocaleDateString()}</span>
                      <button
                        onClick={() => reportReview(r.id)}
                        title="Report this review"
                        className="text-ink-faint hover:text-danger transition-colors"
                      >
                        <Flag size={13} />
                      </button>
                    </div>
                  </div>
                  <StarRating value={r.rating} size={13} />
                  {r.comment && <p className="text-sm text-ink-muted mt-2">{r.comment}</p>}
                </div>
              ))}
              {reviews.length === 0 && <p className="text-ink-muted text-sm">No reviews yet — be the first.</p>}
            </div>
          </section>
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-4 h-fit lg:sticky lg:top-24">
          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="font-mono text-2xl font-bold text-arcane-glow">{formatPrice(game.price_cents)}</div>

            {game.is_preorder ? (
              <div className="mt-4">
                <Countdown target={game.preorder_release_at} />
                <button
                  onClick={handlePreorder}
                  disabled={preordered}
                  className="w-full mt-4 flex items-center justify-center gap-2 bg-signal-arcane text-white font-medium py-2.5 rounded-lg shadow-glow hover:brightness-110 transition-all disabled:opacity-60"
                >
                  <BookmarkPlus size={16} /> {preordered ? 'Pre-ordered' : 'Pre-order Now'}
                </button>
              </div>
            ) : (
              <button
                onClick={handleDownload}
                className="w-full mt-4 flex items-center justify-center gap-2 bg-signal-arcane text-white font-medium py-2.5 rounded-lg shadow-glow hover:brightness-110 transition-all"
              >
                <Download size={16} /> Download
              </button>
            )}

            {actionMsg && <p className="text-xs text-signal-glow mt-2 text-center">{actionMsg}</p>}

            <button
              onClick={toggleWishlist}
              className={`w-full mt-2 flex items-center justify-center gap-2 border font-medium py-2.5 rounded-lg transition-colors
                ${wishlisted ? 'border-signal/50 text-signal-glow bg-signal/10' : 'border-border text-ink-muted hover:border-signal/50 hover:text-ink'}`}
            >
              <BookmarkPlus size={16} /> {wishlisted ? 'On Wishlist' : 'Add to Wishlist'}
            </button>
            <button
              onClick={toggleFavorite}
              className={`w-full mt-2 flex items-center justify-center gap-2 border font-medium py-2.5 rounded-lg transition-colors
                ${favorited ? 'border-arcane/50 text-arcane-glow bg-arcane/10' : 'border-border text-ink-muted hover:border-arcane/50 hover:text-ink'}`}
            >
              <Heart size={16} className={favorited ? 'fill-arcane-glow' : ''} /> {favorited ? 'Favorited' : 'Add to Favorites'}
            </button>

            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted flex items-center gap-1.5"><Tag size={14} />Version</dt>
                <dd className="font-mono">{game.version}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted flex items-center gap-1.5"><HardDrive size={14} />File Size</dt>
                <dd className="font-mono">{formatFileSize(game.file_size_mb)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted flex items-center gap-1.5"><Calendar size={14} />Released</dt>
                <dd>{game.release_date ? new Date(game.release_date).toLocaleDateString() : 'TBA'}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Tag({ size }: { size: number }) {
  return <TagIcon size={size} />;
}

function RequirementsCard({ title, reqs }: { title: string; reqs: Record<string, string> }) {
  if (!reqs) return null;
  const labels: Record<string, string> = { os: 'OS', cpu: 'Processor', ram: 'Memory', gpu: 'Graphics', storage: 'Storage', directx: 'DirectX' };
  return (
    <div className="rounded-xl border border-border p-5">
      <h3 className="font-semibold mb-3">{title}</h3>
      <dl className="space-y-2 text-sm">
        {Object.entries(reqs).map(([key, value]) => (
          <div key={key} className="flex justify-between gap-4">
            <dt className="text-ink-muted shrink-0">{labels[key] || key}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
