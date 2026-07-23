'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AuthShell, AuthInput, AuthButton, AuthError, AuthSuccess } from '@/components/auth/AuthShell';
import { apiClient } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

export default function SignupPage() {
  const { t } = useI18n();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const data = await apiClient.post<{ message: string }>('/auth/signup', { username, email, password });
      setSuccess(data.message);
    } catch (err: any) {
      setError(err.message || 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join DAForGames to wishlist, review, and download games"
      footer={
        <span>
          {t('auth.has_account')}{' '}
          <Link href="/login" className="text-signal-glow hover:underline">{t('nav.login')}</Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit}>
        <AuthError message={error} />
        <AuthSuccess message={success} />
        <AuthInput label={t('auth.username')} value={username} onChange={setUsername} autoComplete="username" />
        <AuthInput label={t('auth.email')} type="email" value={email} onChange={setEmail} autoComplete="email" />
        <AuthInput label={t('auth.password')} type="password" value={password} onChange={setPassword} autoComplete="new-password" />
        <AuthInput label={t('auth.confirm_password')} type="password" value={confirm} onChange={setConfirm} autoComplete="new-password" />
        <AuthButton loading={loading}>{t('nav.signup')}</AuthButton>
      </form>
    </AuthShell>
  );
}
