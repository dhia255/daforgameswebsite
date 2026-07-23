'use client';

import { useEffect, useState } from 'react';
import { EyeOff, Eye, Flag } from 'lucide-react';
import { StarRating } from '@/components/StarRating';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type ModReview = {
  id: string; rating: number; comment: string; status: string; created_at: string;
  username: string; game_title: string; report_count: number;
};

export default function AdminReviewsPage() {
  const { accessToken } = useAuth();
  const [reviews, setReviews] = useState<ModReview[]>([]);

  const load = () => {
    apiClient.get<{ reviews: ModReview[] }>('/admin/reviews', accessToken).then((d) => setReviews(d.reviews)).catch(() => setReviews([]));
  };
  useEffect(load, [accessToken]); // eslint-disable-line react-hooks/exhaustive-deps

  const setStatus = async (r: ModReview, status: string) => {
    await apiClient.patch(`/admin/reviews/${r.id}/status`, { status }, accessToken);
    load();
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-1">Reviews & Reports</h1>
      <p className="text-ink-muted text-sm mb-6">Sorted by report count — most flagged first.</p>

      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <p className="font-medium text-sm">{r.username}</p>
                  <span className="text-ink-faint text-xs">on</span>
                  <p className="text-sm text-signal-glow">{r.game_title}</p>
                  {r.report_count > 0 && (
                    <span className="flex items-center gap-1 text-xs text-danger">
                      <Flag size={11} /> {r.report_count} report{r.report_count > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <div className="mt-2"><StarRating value={r.rating} size={13} /></div>
                {r.comment && <p className="text-sm text-ink-muted mt-2">{r.comment}</p>}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`text-[10px] uppercase px-2 py-1 rounded-md border ${r.status === 'hidden' ? 'text-danger border-danger/30 bg-danger/10' : 'text-success border-success/30 bg-success/10'}`}>
                  {r.status}
                </span>
                {r.status === 'hidden' ? (
                  <button onClick={() => setStatus(r, 'visible')} className="p-2 rounded-lg hover:bg-void text-ink-muted hover:text-success"><Eye size={15} /></button>
                ) : (
                  <button onClick={() => setStatus(r, 'hidden')} className="p-2 rounded-lg hover:bg-void text-ink-muted hover:text-danger"><EyeOff size={15} /></button>
                )}
              </div>
            </div>
          </div>
        ))}
        {reviews.length === 0 && <p className="text-center py-16 text-ink-muted">No reviews to moderate.</p>}
      </div>
    </div>
  );
}
