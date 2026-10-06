'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, UserPlus } from 'lucide-react';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { FormField } from '@/shared/ui/form-field';
import { useAcceptInvite } from '@/features/auth/hooks/use-auth';
import { ApiError } from '@/infrastructure/api/errors/api-error';

const acceptInviteSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type AcceptInviteValues = z.infer<typeof acceptInviteSchema>;

function AcceptInviteForm() {
  const router = useRouter();
  const token = useSearchParams().get('token') ?? '';
  const acceptInvite = useAcceptInvite();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AcceptInviteValues>({
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  async function onSubmit(values: AcceptInviteValues) {
    setFormError(null);
    try {
      await acceptInvite.mutateAsync({ token, password: values.password });
      router.push('/');
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-app-bg px-4 py-12">
      <Card className="w-full max-w-md p-6 sm:p-10">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-info-bg">
          <UserPlus className="h-8 w-8 text-navy" aria-hidden />
        </div>
        <h1 className="mt-5 text-2xl font-black text-navy">Accept Your Invite</h1>
        <p className="mt-2 text-sm text-text-muted">Choose a password to finish setting up your admin account.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
          {(formError || !token) && (
            <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
              {formError ?? 'This invite link is missing its token. Open the link from your invite email.'}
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
          <Button type="submit" variant="primary" className="w-full" isLoading={acceptInvite.isPending} disabled={!token}>
            Set Password &amp; Sign In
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

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={null}>
      <AcceptInviteForm />
    </Suspense>
  );
}
