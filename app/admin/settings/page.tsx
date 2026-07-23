'use client';

import { useEffect, useState } from 'react';
import { Save, DatabaseBackup, Plus, Trash2 } from 'lucide-react';
import { DropzoneUploader } from '@/components/admin/DropzoneUploader';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type Settings = {
  site_name?: string;
  theme_colors?: { primary: string; secondary: string; background: string };
  languages?: string[];
  homepage_tagline?: string;
  logo_url?: string;
};

type Announcement = { id: number; title: string; body: string; created_at: string };

const TABS = ['General', 'Announcements', 'Backup & Restore'] as const;

export default function AdminSettingsPage() {
  const { accessToken } = useAuth();
  const [tab, setTab] = useState<typeof TABS[number]>('General');
  const [settings, setSettings] = useState<Settings>({});
  const [saved, setSaved] = useState(false);

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', body: '' });

  const [backups, setBackups] = useState<string[]>([]);
  const [backingUp, setBackingUp] = useState(false);

  useEffect(() => {
    apiClient.get<{ settings: Settings }>('/admin/settings', accessToken).then((d) => setSettings(d.settings)).catch(() => {});
    apiClient.get<{ announcements: Announcement[] }>('/admin/announcements', accessToken).then((d) => setAnnouncements(d.announcements)).catch(() => {});
    apiClient.get<{ backups: string[] }>('/admin/backups', accessToken).then((d) => setBackups(d.backups)).catch(() => {});
  }, [accessToken]);

  const saveSettings = async () => {
    await apiClient.put('/admin/settings', settings, accessToken);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addAnnouncement = async () => {
    if (!newAnnouncement.title || !newAnnouncement.body) return;
    const { announcement } = await apiClient.post<{ announcement: Announcement }>('/admin/announcements', newAnnouncement, accessToken);
    setAnnouncements((prev) => [announcement, ...prev]);
    setNewAnnouncement({ title: '', body: '' });
  };
  const removeAnnouncement = async (id: number) => {
    await apiClient.delete(`/admin/announcements/${id}`, accessToken);
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  const runBackup = async () => {
    setBackingUp(true);
    try {
      await apiClient.post('/admin/backup', undefined, accessToken);
      const d = await apiClient.get<{ backups: string[] }>('/admin/backups', accessToken);
      setBackups(d.backups);
    } finally {
      setBackingUp(false);
    }
  };
  const restore = async (filename: string) => {
    if (!confirm(`Restore database from ${filename}? This will overwrite current data.`)) return;
    await apiClient.post('/admin/restore', { filename }, accessToken);
    alert('Database restored.');
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl font-bold mb-1">Settings</h1>
      <p className="text-ink-muted text-sm mb-6">Configure branding, announcements, and backups.</p>

      <div className="flex gap-2 border-b border-border mb-8">
        {TABS.map((tKey) => (
          <button
            key={tKey}
            onClick={() => setTab(tKey)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors
              ${tab === tKey ? 'border-signal text-signal-glow' : 'border-transparent text-ink-muted hover:text-ink'}`}
          >
            {tKey}
          </button>
        ))}
      </div>

      {tab === 'General' && (
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-5">
          <label className="block">
            <span className="block text-sm text-ink-muted mb-1.5">Site name</span>
            <input
              value={settings.site_name || ''}
              onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
              className="w-full rounded-lg border border-border bg-void px-3.5 py-2.5 text-sm outline-none focus:border-signal"
            />
          </label>
          <label className="block">
            <span className="block text-sm text-ink-muted mb-1.5">Homepage tagline</span>
            <input
              value={settings.homepage_tagline || ''}
              onChange={(e) => setSettings({ ...settings, homepage_tagline: e.target.value })}
              className="w-full rounded-lg border border-border bg-void px-3.5 py-2.5 text-sm outline-none focus:border-signal"
            />
          </label>
          <div className="grid grid-cols-3 gap-4">
            {(['primary', 'secondary', 'background'] as const).map((key) => (
              <label key={key} className="block">
                <span className="block text-sm text-ink-muted mb-1.5 capitalize">{key} color</span>
                <input
                  type="color"
                  value={settings.theme_colors?.[key] || '#4F7CFF'}
                  onChange={(e) => setSettings({
                    ...settings,
                    theme_colors: { ...(settings.theme_colors as any), [key]: e.target.value },
                  })}
                  className="w-full h-10 rounded-lg border border-border bg-void cursor-pointer"
                />
              </label>
            ))}
          </div>
          <div>
            <span className="block text-sm text-ink-muted mb-1.5">Site logo</span>
            <DropzoneUploader
              label="Drop a logo image"
              accept="image/*"
              uploadFn={async (file) => {
                const fd = new FormData();
                fd.append('logo', file);
                return apiClient.upload('/admin/settings/logo', fd, accessToken);
              }}
              onUploaded={(url) => setSettings({ ...settings, logo_url: url })}
            />
          </div>
          <button
            onClick={saveSettings}
            className="flex items-center gap-2 bg-signal-arcane text-white text-sm font-medium px-5 py-2.5 rounded-lg shadow-glow hover:brightness-110 transition-all"
          >
            <Save size={15} /> {saved ? 'Saved!' : 'Save Settings'}
          </button>
        </div>
      )}

      {tab === 'Announcements' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
            <input
              placeholder="Announcement title"
              value={newAnnouncement.title}
              onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
              className="w-full rounded-lg border border-border bg-void px-3.5 py-2.5 text-sm outline-none focus:border-signal"
            />
            <textarea
              placeholder="Announcement body"
              rows={3}
              value={newAnnouncement.body}
              onChange={(e) => setNewAnnouncement({ ...newAnnouncement, body: e.target.value })}
              className="w-full rounded-lg border border-border bg-void px-3.5 py-2.5 text-sm outline-none focus:border-signal resize-none"
            />
            <button onClick={addAnnouncement} className="flex items-center gap-2 bg-signal-arcane text-white text-sm font-medium px-4 py-2 rounded-lg hover:brightness-110">
              <Plus size={15} /> Publish Announcement
            </button>
          </div>
          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="rounded-xl border border-border bg-surface p-4 flex justify-between items-start gap-4">
                <div>
                  <p className="font-medium text-sm">{a.title}</p>
                  <p className="text-xs text-ink-muted mt-1">{a.body}</p>
                </div>
                <button onClick={() => removeAnnouncement(a.id)} className="p-2 rounded-lg hover:bg-void text-ink-muted hover:text-danger flex-shrink-0">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'Backup & Restore' && (
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">Database backup</p>
              <p className="text-xs text-ink-muted mt-1">Creates a full pg_dump snapshot on the server.</p>
            </div>
            <button
              onClick={runBackup} disabled={backingUp}
              className="flex items-center gap-2 bg-signal-arcane text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:brightness-110 disabled:opacity-60"
            >
              <DatabaseBackup size={15} /> {backingUp ? 'Backing up…' : 'Run Backup'}
            </button>
          </div>
          <div>
            <p className="text-sm text-ink-muted mb-2">Available backups</p>
            <div className="space-y-2">
              {backups.map((b) => (
                <div key={b} className="flex items-center justify-between rounded-lg border border-border bg-void px-4 py-2.5">
                  <span className="font-mono text-xs text-ink-muted">{b}</span>
                  <button onClick={() => restore(b)} className="text-xs text-arcane-glow hover:underline">Restore</button>
                </div>
              ))}
              {backups.length === 0 && <p className="text-xs text-ink-faint">No backups yet.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
