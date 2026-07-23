'use client';

import { useEffect, useState } from 'react';
import { Ban, CheckCircle, Trash2, Search } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type AdminUser = {
  id: string; username: string; email: string; role: string; status: string;
  email_verified: boolean; created_at: string;
};

export default function AdminUsersPage() {
  const { accessToken } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState('');

  const load = () => {
    const params = new URLSearchParams({ limit: '50' });
    if (search) params.set('search', search);
    apiClient.get<{ users: AdminUser[] }>(`/admin/users?${params.toString()}`, accessToken)
      .then((d) => setUsers(d.users)).catch(() => setUsers([]));
  };

  useEffect(load, [accessToken]); // eslint-disable-line react-hooks/exhaustive-deps

  const setStatus = async (u: AdminUser, status: string) => {
    await apiClient.patch(`/admin/users/${u.id}/status`, { status }, accessToken);
    load();
  };
  const setRole = async (u: AdminUser, role: string) => {
    await apiClient.patch(`/admin/users/${u.id}/role`, { role }, accessToken);
    load();
  };
  const remove = async (u: AdminUser) => {
    if (!confirm(`Delete user "${u.username}"?`)) return;
    await apiClient.delete(`/admin/users/${u.id}`, accessToken);
    load();
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-1">Users</h1>
      <p className="text-ink-muted text-sm mb-6">Manage roles, bans, and accounts.</p>

      <div className="relative max-w-xs mb-4">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()}
          placeholder="Search by name or email..."
          className="w-full rounded-lg border border-border bg-surface pl-9 pr-3 py-2 text-sm outline-none focus:border-signal"
        />
      </div>

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-elevated text-ink-faint text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-5 py-3 font-medium">User</th>
              <th className="text-left px-5 py-3 font-medium">Role</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              <th className="text-left px-5 py-3 font-medium">Joined</th>
              <th className="text-right px-5 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-border hover:bg-elevated/40">
                <td className="px-5 py-3">
                  <p className="font-medium">{u.username}</p>
                  <p className="text-xs text-ink-faint">{u.email}</p>
                </td>
                <td className="px-5 py-3">
                  <select
                    value={u.role}
                    onChange={(e) => setRole(u, e.target.value)}
                    className="rounded-md border border-border bg-void px-2 py-1 text-xs outline-none focus:border-signal"
                  >
                    <option value="user">User</option>
                    <option value="moderator">Moderator</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="px-5 py-3">
                  <span className={`text-xs px-2 py-1 rounded-md border ${u.status === 'banned' ? 'text-danger border-danger/30 bg-danger/10' : 'text-success border-success/30 bg-success/10'}`}>
                    {u.status}
                  </span>
                </td>
                <td className="px-5 py-3 text-ink-muted text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-2">
                    {u.status === 'banned' ? (
                      <button onClick={() => setStatus(u, 'active')} title="Unban" className="p-2 rounded-lg hover:bg-void text-ink-muted hover:text-success"><CheckCircle size={15} /></button>
                    ) : (
                      <button onClick={() => setStatus(u, 'banned')} title="Ban" className="p-2 rounded-lg hover:bg-void text-ink-muted hover:text-danger"><Ban size={15} /></button>
                    )}
                    <button onClick={() => remove(u)} title="Delete" className="p-2 rounded-lg hover:bg-void text-ink-muted hover:text-danger"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={5} className="text-center py-12 text-ink-muted">No users found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
