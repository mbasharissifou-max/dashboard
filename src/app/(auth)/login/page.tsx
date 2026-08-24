'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Home } from 'lucide-react';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { FormField } from '@/shared/ui/form-field';
import { loginFormSchema, type LoginFormValues } from '@/features/auth/model/schema';
import { useLogin } from '@/features/auth/hooks/use-auth';
import { ApiError } from '@/infrastructure/api/errors/api-error';

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginFormValues) {
    setFormError(null);
    try {
      const result = await login.mutateAsync(values);
      if (result.requiresVerification) {
        router.push(`/verify-email?email=${encodeURIComponent(result.email)}`);
      } else {
        router.push('/');
      }
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <Card className="w-full max-w-md p-10 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gold/15">
        <Home className="h-8 w-8 text-gold" aria-hidden />
      </div>
      <h1 className="mt-5 text-2xl font-black text-navy">Welcome Back</h1>
      <p className="mt-2 text-sm text-text-muted">Sign in to the HouseOps Admin Portal</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4 text-left">
        {formError && (
          <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
            {formError}
          </p>
        )}
        <FormField
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@houseops.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <FormField
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" variant="primary" className="mt-2 w-full" isLoading={login.isPending}>
          Sign In
        </Button>
      </form>

      <p className="mt-6 text-xs text-text-faint">
        Demo credentials — admin@houseops.com / password123
      </p>
    </Card>
  );
}
