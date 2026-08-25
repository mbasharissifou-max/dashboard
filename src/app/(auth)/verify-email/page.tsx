'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail } from 'lucide-react';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { OtpInput } from '@/shared/ui/otp-input';
import { useVerifyEmail, useResendCode } from '@/features/auth/hooks/use-auth';
import { ApiError } from '@/infrastructure/api/errors/api-error';

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') ?? '';
  const mode = searchParams.get('mode') === 'reset' ? 'reset' : 'signup';

  const verifyEmail = useVerifyEmail(mode);
  const resendCode = useResendCode();
  const [code, setCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const isComplete = code.length === 6;

  async function handleVerify() {
    setFormError(null);
    try {
      await verifyEmail.mutateAsync({ email, code });
      router.push('/');
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-app-bg px-3 py-12 sm:px-4">
      <Card className="w-full max-w-md p-5 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-info-bg">
          <Mail className="h-8 w-8 text-navy" aria-hidden />
        </div>
        <h1 className="mt-5 text-2xl font-black text-navy">Verify Your Email</h1>
        <p className="mt-2 text-sm text-text-muted">
          Enter the 6-digit code sent to
          <br />
          <span className="font-bold text-navy">{email || 'your email'}</span>
        </p>

        <div className="mt-6">
          <OtpInput value={code} onChange={setCode} disabled={verifyEmail.isPending} />
        </div>

        {formError && (
          <p role="alert" className="mt-4 rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
            {formError}
          </p>
        )}

        <Button
          type="button"
          variant="primary"
          className="mt-6 w-full"
          onClick={handleVerify}
          isLoading={verifyEmail.isPending}
          disabled={!isComplete}
        >
          Verify &amp; Continue
        </Button>

        <p className="mt-5 text-sm text-text-muted">
          Didn&apos;t receive it?{' '}
          <button
            type="button"
            onClick={() => resendCode.mutate(email)}
            disabled={resendCode.isPending || !email}
            className="font-bold text-gold hover:underline disabled:opacity-60"
          >
            Resend Code
          </button>
        </p>
      </Card>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailForm />
    </Suspense>
  );
}