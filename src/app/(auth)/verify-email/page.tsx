'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, Mail } from 'lucide-react';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { FormField } from '@/shared/ui/form-field';
import { OtpInput } from '@/shared/ui/otp-input';
import { useVerifyEmail, useResendCode, useResetPassword } from '@/features/auth/hooks/use-auth';
import { ApiError } from '@/infrastructure/api/errors/api-error';

const newPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type NewPasswordValues = z.infer<typeof newPasswordSchema>;

function NewPasswordForm({ resetToken }: { resetToken: string }) {
  const router = useRouter();
  const resetPassword = useResetPassword();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  async function onSubmit(values: NewPasswordValues) {
    setFormError(null);
    try {
      await resetPassword.mutateAsync({ resetToken, newPassword: values.password });
      router.push('/');
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-app-bg px-3 py-12 sm:px-4">
      <Card className="w-full max-w-md p-5 sm:p-10">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-info-bg">
          <Lock className="h-8 w-8 text-navy" aria-hidden />
        </div>
        <h1 className="mt-5 text-2xl font-black text-navy">Set a New Password</h1>
        <p className="mt-2 text-sm text-text-muted">Your code is verified. Choose a new password to continue.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
          {formError && (
            <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
              {formError}
            </p>
          )}
          <FormField
            label="New Password"
            type="password"
            autoComplete="new-password"
            leadingIcon={<Lock className="h-4 w-4" aria-hidden />}
            error={errors.password?.message}
            {...register('password')}
          />
          <FormField
            label="Confirm Password"
            type="password"
            autoComplete="new-password"
            leadingIcon={<Lock className="h-4 w-4" aria-hidden />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <Button type="submit" variant="primary" className="w-full" isLoading={resetPassword.isPending}>
            Update Password &amp; Sign In
          </Button>
        </form>
      </Card>
    </div>
  );
}

function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email') ?? '';

  const verifyEmail = useVerifyEmail();
  const resendCode = useResendCode();
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const isComplete = code.length === 6;

  async function handleVerify() {
    setFormError(null);
    try {
      const result = await verifyEmail.mutateAsync({ email, code });
      setResetToken(result.resetToken);
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
  }

  if (resetToken) return <NewPasswordForm resetToken={resetToken} />;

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
