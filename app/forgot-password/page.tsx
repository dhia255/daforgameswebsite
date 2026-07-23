'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AuthShell, AuthInput, AuthButton, AuthError, AuthSuccess } from '@/components/auth/AuthShell';
import { apiClient } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const data = await apiClient.post<{ message: string }>('/auth/forgot-password', { email });
      setSuccess(data.message);
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email and we'll send you a reset link"
      footer={<Link href="/login" className="text-signal-glow hover:underline">Back to log in</Link>}
    >
      <form onSubmit={handleSubmit}>
        <AuthError message={error} />
        <AuthSuccess message={success} />
        <AuthInput label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
        <AuthButton loading={loading}>Send reset link</AuthButton>
      </form>
    </AuthShell>
  );
}
