'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DropzoneUploader } from '@/components/admin/DropzoneUploader';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type Category = { id: number; name: string };
type Tag = { id: number; name: string };

export default function NewGamePage() {
  const { accessToken } = useAuth();
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '', shortDescription: '', description: '', categoryId: '', version: '1.0.0',
    fileSizeMb: '', priceCents: '', releaseDate: '', isPreorder: false, preorderReleaseAt: '',
    coverImageUrl: '', bannerImageUrl: '', trailerUrl: '', downloadUrl: '',
  });

  useEffect(() => {
    apiClient.get<{ categories: Category[] }>('/categories').then((d) => setCategories(d.categories)).catch(() => {});
    apiClient.get<{ tags: Tag[] }>('/tags').then((d) => setTags(d.tags)).catch(() => {});
  }, []);

  const set = (key: string, value: any) => setForm((f) => ({ ...f, [key]: value }));

  const uploadTo = (kind: 'banner' | 'thumbnail' | 'trailer' | 'build') => async (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiClient.upload<{ url: string }>(`/admin/upload/${kind}`, fd, accessToken);
  };

  const toggleTag = (id: number) => {
    setSelectedTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await apiClient.post('/games', {
        ...form,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        fileSizeMb: form.fileSizeMb ? Number(form.fileSizeMb) : null,
        priceCents: form.priceCents ? Math.round(Number(form.priceCents) * 100) : 0,
        tagIds: selectedTags,
      }, accessToken);
      router.push('/admin/games');
    } catch (err: any) {
      setError(err.message || 'Failed to create game.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl font-bold mb-1">Add New Game</h1>
      <p className="text-ink-muted text-sm mb-8">Fill in the details below. You can publish it once it's ready.</p>

      <form onSubmit={handleSubmit} className="space-y-8">
        {error && <div className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</div>}

        <section className="rounded-2xl border border-border bg-surface p-6 space-y-4">
          <h2 className="font-display font-semibold text-sm text-ink-muted uppercase tracking-wider">Basics</h2>
          <Field label="Title">
            <input required value={form.title} onChange={(e) => set('title', e.target.value)} className={inputCls} />
          </Field>
          <Field label="Short description">
            <input required value={form.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} className={inputCls} maxLength={300} />
          </Field>
          <Field label="Full description">
            <textarea required rows={5} value={form.description} onChange={(e) => set('description', e.target.value)} className={`${inputCls} resize-none`} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Category">
              <select value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)} className={inputCls}>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Version">
              <input value={form.version} onChange={(e) => set('version', e.target.value)} className={inputCls} />
            </Field>
          </div>
          <Field label="Tags">
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <button
                  type="button" key={t.id} onClick={() => toggleTag(t.id)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition-colors
                    ${selectedTags.includes(t.id) ? 'bg-signal/15 border-signal/40 text-signal-glow' : 'border-border text-ink-muted hover:text-ink'}`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </Field>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-6 space-y-4">
          <h2 className="font-display font-semibold text-sm text-ink-muted uppercase tracking-wider">Pricing & Release</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Price (USD, 0 = free)">
              <input type="number" step="0.01" min="0" value={form.priceCents} onChange={(e) => set('priceCents', e.target.value)} className={inputCls} />
            </Field>
            <Field label="File size (MB)">
              <input type="number" min="0" value={form.fileSizeMb} onChange={(e) => set('fileSizeMb', e.target.value)} className={inputCls} />
            </Field>
          </div>
          <Field label="Release date">
            <input type="date" value={form.releaseDate} onChange={(e) => set('releaseDate', e.target.value)} className={inputCls} />
          </Field>
          <label className="flex items-center gap-2 text-sm text-ink-muted">
            <input type="checkbox" checked={form.isPreorder} onChange={(e) => set('isPreorder', e.target.checked)} className="accent-signal" />
            This game is available for pre-order
          </label>
          {form.isPreorder && (
            <Field label="Pre-order release date/time">
              <input type="datetime-local" value={form.preorderReleaseAt} onChange={(e) => set('preorderReleaseAt', e.target.value)} className={inputCls} />
            </Field>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-surface p-6 space-y-4">
          <h2 className="font-display font-semibold text-sm text-ink-muted uppercase tracking-wider">Media & Build</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <DropzoneUploader label="Drop cover / thumbnail" accept="image/*" uploadFn={uploadTo('thumbnail')} onUploaded={(url) => set('coverImageUrl', url)} />
            <DropzoneUploader label="Drop banner image" accept="image/*" uploadFn={uploadTo('banner')} onUploaded={(url) => set('bannerImageUrl', url)} />
            <DropzoneUploader label="Drop trailer video" accept="video/*" uploadFn={uploadTo('trailer')} onUploaded={(url) => set('trailerUrl', url)} />
            <DropzoneUploader label="Drop game build (.zip)" accept=".zip" uploadFn={uploadTo('build')} onUploaded={(url) => set('downloadUrl', url)} />
          </div>
        </section>

        <button
          type="submit" disabled={saving}
          className="bg-signal-arcane text-white font-medium px-6 py-3 rounded-xl shadow-glow hover:brightness-110 transition-all disabled:opacity-60"
        >
          {saving ? 'Creating…' : 'Create Game'}
        </button>
      </form>
    </div>
  );
}

const inputCls = 'w-full rounded-lg border border-border bg-void px-3.5 py-2.5 text-sm text-ink outline-none focus:border-signal transition-colors';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm text-ink-muted mb-1.5">{label}</span>
      {children}
    </label>
  );
}
