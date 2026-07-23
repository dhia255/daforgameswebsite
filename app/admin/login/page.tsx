'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';

export default function AdminLoginPage() {
  const { login, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (user?.role === 'admin') router.replace('/admin');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      router.push('/admin');
    } catch (err: any) {
      setError(err.message || 'Unable to log in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-void card-grid-bg relative overflow-hidden px-4">
      <div className="absolute inset-0 bg-grid-fade pointer-events-none" />
      <div className="relative w-full max-w-sm rounded-2xl border border-border bg-surface p-8 shadow-glow">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-signal-arcane flex items-center justify-center shadow-glow mb-3">
            <ShieldCheck className="text-white" size={22} />
          </div>
          <h1 className="font-display text-xl font-bold">Admin Console</h1>
          <p className="text-xs text-ink-muted mt-1">Restricted access — authorized staff only</p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
              {error}
            </div>
          )}
          <label className="block mb-4">
            <span className="block text-sm text-ink-muted mb-1.5">Email</span>
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-border bg-void px-3.5 py-2.5 text-sm outline-none focus:border-signal"
            />
          </label>
          <label className="block mb-6">
            <span className="block text-sm text-ink-muted mb-1.5">Password</span>
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-border bg-void px-3.5 py-2.5 text-sm outline-none focus:border-signal"
            />
          </label>
          <button
            type="submit" disabled={loading}
            className="w-full bg-signal-arcane text-white font-medium py-2.5 rounded-lg shadow-glow hover:brightness-110 transition-all disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="mt-5 text-center text-[11px] text-ink-faint">
          Demo: admin@daforgames.example / (see .env ADMIN_PASSWORD)
        </p>
      </div>
    </div>
  );
}
