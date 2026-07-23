'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type LogEntry = {
  id: number; action: string; target_type?: string; target_id?: string;
  metadata?: Record<string, unknown>; created_at: string; actor?: string;
};

export default function AdminLogsPage() {
  const { accessToken } = useAuth();
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    apiClient.get<{ logs: LogEntry[] }>('/admin/logs', accessToken).then((d) => setLogs(d.logs)).catch(() => setLogs([]));
  }, [accessToken]);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-1">Activity Logs</h1>
      <p className="text-ink-muted text-sm mb-6">Audit trail of admin and moderator actions.</p>

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-elevated text-ink-faint text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-5 py-3 font-medium">Actor</th>
              <th className="text-left px-5 py-3 font-medium">Action</th>
              <th className="text-left px-5 py-3 font-medium">Target</th>
              <th className="text-left px-5 py-3 font-medium">When</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-t border-border hover:bg-elevated/40">
                <td className="px-5 py-3">{l.actor || 'System'}</td>
                <td className="px-5 py-3 font-mono text-xs text-signal-glow">{l.action}</td>
                <td className="px-5 py-3 text-ink-muted text-xs">
                  {l.target_type ? `${l.target_type}:${l.target_id}` : '—'}
                </td>
                <td className="px-5 py-3 text-ink-muted text-xs">{new Date(l.created_at).toLocaleString()}</td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr><td colSpan={4} className="text-center py-12 text-ink-muted">No activity recorded yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
