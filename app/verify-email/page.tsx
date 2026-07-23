'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { apiClient } from '@/lib/api';

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) { setStatus('error'); setMessage('Missing verification token.'); return; }
    apiClient.get<{ message: string }>(`/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then((d) => { setStatus('success'); setMessage(d.message); })
      .catch((err) => { setStatus('error'); setMessage(err.message); });
  }, [token]);

  return (
    <AuthShell title="Email verification">
      <div className="flex flex-col items-center text-center gap-4 py-4">
        {status === 'loading' && <Loader2 className="animate-spin text-signal-glow" size={36} />}
        {status === 'success' && <CheckCircle2 className="text-success" size={36} />}
        {status === 'error' && <XCircle className="text-danger" size={36} />}
        <p className="text-sm text-ink-muted">{message || 'Verifying your email…'}</p>
        {status !== 'loading' && (
          <Link href="/login" className="text-signal-glow text-sm hover:underline">Go to log in</Link>
        )}
      </div>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailInner />
    </Suspense>
  );
}
