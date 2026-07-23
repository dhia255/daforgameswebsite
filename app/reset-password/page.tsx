'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AuthShell, AuthInput, AuthButton, AuthError, AuthSuccess } from '@/components/auth/AuthShell';
import { apiClient } from '@/lib/api';

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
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
      const data = await apiClient.post<{ message: string }>('/auth/reset-password', { token, password });
      setSuccess(data.message);
    } catch (err: any) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      footer={<Link href="/login" className="text-signal-glow hover:underline">Back to log in</Link>}
    >
      {!token ? (
        <AuthError message="This reset link is missing its token. Please use the link from your email." />
      ) : (
        <form onSubmit={handleSubmit}>
          <AuthError message={error} />
          <AuthSuccess message={success} />
          <AuthInput label="New password" type="password" value={password} onChange={setPassword} autoComplete="new-password" />
          <AuthInput label="Confirm password" type="password" value={confirm} onChange={setConfirm} autoComplete="new-password" />
          <AuthButton loading={loading}>Update password</AuthButton>
        </form>
      )}
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordInner />
    </Suspense>
  );
}
