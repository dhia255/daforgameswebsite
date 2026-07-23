'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type AdminPreorder = {
  id: string; status: string; created_at: string; username: string; email: string;
  game_title: string; preorder_release_at: string;
};

export default function AdminPreordersPage() {
  const { accessToken } = useAuth();
  const [preorders, setPreorders] = useState<AdminPreorder[]>([]);

  useEffect(() => {
    apiClient.get<{ preorders: AdminPreorder[] }>('/admin/preorders', accessToken)
      .then((d) => setPreorders(d.preorders)).catch(() => setPreorders([]));
  }, [accessToken]);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-1">Pre-orders</h1>
      <p className="text-ink-muted text-sm mb-6">All confirmed and cancelled pre-orders across the platform.</p>

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-elevated text-ink-faint text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-5 py-3 font-medium">User</th>
              <th className="text-left px-5 py-3 font-medium">Game</th>
              <th className="text-left px-5 py-3 font-medium">Release</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              <th className="text-left px-5 py-3 font-medium">Ordered</th>
            </tr>
          </thead>
          <tbody>
            {preorders.map((p) => (
              <tr key={p.id} className="border-t border-border hover:bg-elevated/40">
                <td className="px-5 py-3">
                  <p className="font-medium">{p.username}</p>
                  <p className="text-xs text-ink-faint">{p.email}</p>
                </td>
                <td className="px-5 py-3 text-signal-glow">{p.game_title}</td>
                <td className="px-5 py-3 text-ink-muted text-xs font-mono">
                  {p.preorder_release_at ? new Date(p.preorder_release_at).toLocaleDateString() : '—'}
                </td>
                <td className="px-5 py-3">
                  <span className={`text-xs px-2 py-1 rounded-md border ${p.status === 'confirmed' ? 'text-success border-success/30 bg-success/10' : 'text-ink-faint border-border bg-elevated'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-5 py-3 text-ink-muted text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {preorders.length === 0 && (
              <tr><td colSpan={5} className="text-center py-12 text-ink-muted">No pre-orders yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
