'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthShell, AuthInput, AuthButton, AuthError } from '@/components/auth/AuthShell';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useI18n();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Unable to log in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to continue to DAForGames"
      footer={
        <span>
          {t('auth.no_account')}{' '}
          <Link href="/signup" className="text-signal-glow hover:underline">{t('nav.signup')}</Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit}>
        <AuthError message={error} />
        <AuthInput label={t('auth.email')} type="email" value={email} onChange={setEmail} autoComplete="email" />
        <AuthInput label={t('auth.password')} type="password" value={password} onChange={setPassword} autoComplete="current-password" />
        <div className="text-right mb-4 -mt-2">
          <Link href="/forgot-password" className="text-xs text-ink-muted hover:text-signal-glow">
            {t('auth.forgot_password')}
          </Link>
        </div>
        <AuthButton loading={loading}>{t('nav.login')}</AuthButton>
      </form>
      <p className="mt-4 text-center text-[11px] text-ink-faint">
        Demo admin: admin@daforgames.example — Demo user: nova@example.com
      </p>
    </AuthShell>
  );
}
