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
import { getMockLoginAccounts, MOCK_LOGIN_PASSWORD } from '@/infrastructure/api/adapters/mock/data/auth';
import { apiConfig } from '@/infrastructure/api/config/api-config';

const HERO_STATS = [
  { value: '1,284', label: 'Total Users' },
  { value: '342', label: 'Active Listings' },
  { value: '28', label: 'Pending Reviews' },
];

// Every seeded team member has a mock login — including the suspended and
// invited ones, so their accounts are deliberately shown here too and the
// demo can prove they're correctly blocked at sign-in.
const DEMO_ACCOUNTS = getMockLoginAccounts();

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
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

  function fillDemoAccount(email: string) {
    setValue('email', email, { shouldValidate: true });
    setValue('password', MOCK_LOGIN_PASSWORD, { shouldValidate: true });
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
              placeholder="owner@houseops.app"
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

          {apiConfig.showDemoAccounts && (
            <div className="mt-6 rounded-control border border-[rgba(30,58,95,0.1)] bg-white p-4">
              <p className="text-[10px] font-black uppercase tracking-wide text-text-muted">
                Demo Accounts — password: {MOCK_LOGIN_PASSWORD}
              </p>
              <ul className="mt-2 space-y-1.5">
                {DEMO_ACCOUNTS.map((account) => (
                  <li key={account.email}>
                    <button
                      type="button"
                      onClick={() => fillDemoAccount(account.email)}
                      className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs hover:bg-slate-50"
                    >
                      <span className="font-semibold text-navy">
                        {account.name}
                        <span className="ml-1.5 font-normal text-text-faint">({account.email})</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 font-bold text-slate-600">
                        {account.role === 'owner' ? 'Owner' : 'Admin'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-2 px-2 text-[11px] text-text-faint">
                Suspended or invited accounts will correctly fail to sign in — that&apos;s expected.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}