'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Home, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { FormField } from '@/shared/ui/form-field';
import { loginFormSchema, type LoginFormValues } from '@/features/auth/model/schema';
import { useLogin } from '@/features/auth/hooks/use-auth';
import { ApiError } from '@/infrastructure/api/errors/api-error';

const HERO_STATS = [
  { value: '1,284', label: 'Total Users' },
  { value: '342', label: 'Active Listings' },
  { value: '28', label: 'Pending Reviews' },
];

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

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
    <div className="flex min-h-screen">
      {/* Left panel — brand / hero */}
      <div className="relative hidden w-1/2 flex-col justify-between bg-navy px-16 py-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold/15">
            <Home className="h-5 w-5 text-gold" aria-hidden />
          </div>
          <p className="text-lg font-black">HouseOps</p>
        </div>

        <div>
          <p className="text-xs font-black uppercase tracking-widest text-white/40">Admin Portal</p>
          <h1 className="mt-4 text-5xl font-black leading-[1.1]">
            Manage your
            <br />
            housing platform
          </h1>
          <p className="mt-5 max-w-md text-base text-white/60">
            Comprehensive admin tools designed for military housing communities. Review, approve,
            and manage everything from one place.
          </p>

          <div className="mt-10 flex gap-10">
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-black">{stat.value}</p>
                <p className="text-sm text-white/50">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-sm text-white/40">© 2024 HouseOps. All rights reserved.</p>
      </div>

      {/* Right panel — form */}
      <div className="flex w-full flex-1 items-center justify-center bg-app-bg px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-md">
          {/* Mobile-only logo, since the brand panel is hidden below lg */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold/15">
              <Home className="h-5 w-5 text-gold" aria-hidden />
            </div>
            <p className="text-lg font-black text-navy">HouseOps</p>
          </div>

          <h2 className="text-3xl font-black text-navy">Welcome back</h2>
          <p className="mt-2 text-sm text-text-muted">Sign in to your admin account to continue.</p>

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
              error={errors.email?.message}
              {...register('email')}
            />
            <div>
              <FormField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                error={errors.password?.message}
                trailingSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="text-text-faint hover:text-navy"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
                  </button>
                }
                {...register('password')}
              />
              <div className="mt-2 text-right">
                <Link href="/reset-password" className="text-sm font-bold text-navy hover:underline">
                  Forgot password?
                </Link>
              </div>
            </div>

            <Button type="submit" variant="primary" className="w-full" isLoading={login.isPending}>
              Sign In to Admin Portal
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-text-faint">
            Demo credentials — admin@houseops.com / password123
          </p>
        </div>
      </div>
    </div>
  );
}
