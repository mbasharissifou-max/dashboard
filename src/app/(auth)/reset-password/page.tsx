'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Mail } from 'lucide-react';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { FormField } from '@/shared/ui/form-field';
import { resetPasswordFormSchema, type ResetPasswordFormValues } from '@/features/auth/model/schema';
import { useRequestPasswordReset } from '@/features/auth/hooks/use-auth';
import { ApiError } from '@/infrastructure/api/errors/api-error';

export default function ResetPasswordPage() {
  const router = useRouter();
  const requestReset = useRequestPasswordReset();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit(values: ResetPasswordFormValues) {
    setFormError(null);
    try {
      await requestReset.mutateAsync(values.email);
      router.push(`/verify-email?email=${encodeURIComponent(values.email)}&mode=reset`);
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-app-bg px-4 py-12">
      <Card className="w-full max-w-md p-6 sm:p-10">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-warning-bg">
          <KeyRound className="h-8 w-8 text-gold" aria-hidden />
        </div>
        <h1 className="mt-5 text-2xl font-black text-navy">Reset Password</h1>
        <p className="mt-2 text-sm text-text-muted">Enter your email and we&apos;ll send you a reset link.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
          {formError && (
            <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
              {formError}
            </p>
          )}
          <FormField
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="admin@houseops.com"
            leadingIcon={<Mail className="h-4 w-4" aria-hidden />}
            error={errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" variant="primary" className="w-full" isLoading={requestReset.isPending}>
            Send OTP
          </Button>
        </form>

        <p className="mt-5 text-center">
          <Link href="/login" className="text-sm font-bold text-navy hover:underline">
            Back to Sign In
          </Link>
        </p>
      </Card>
    </div>
  );
}