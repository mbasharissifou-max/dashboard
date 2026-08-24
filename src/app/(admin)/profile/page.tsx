'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LogOut, Lock } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { FormField } from '@/shared/ui/form-field';
import { StatusBadge } from '@/shared/ui/status-badge';
import { toast } from '@/shared/lib/toast';
import { logout } from '@/shared/lib/auth';
import {
  profileFormSchema,
  passwordFormSchema,
  type ProfileFormValues,
  type PasswordFormValues,
} from '@/features/profile/model/schema';

const CURRENT_ADMIN = {
  fullName: 'Admin User',
  email: 'admin@houseops.com',
  phone: '+1 (555) 000-0001',
  department: 'Platform Administration',
  role: 'Super Administrator',
  memberSince: 'Jan 1, 2024',
};

export default function ProfilePage() {
  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: CURRENT_ADMIN.fullName,
      email: CURRENT_ADMIN.email,
      phone: CURRENT_ADMIN.phone,
      department: CURRENT_ADMIN.department,
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  function onSaveProfile(values: ProfileFormValues) {
    // Wired to the profile mutation once a real backend exists.
    console.info('Saving profile', values);
    toast.success('Profile updated', 'Your changes have been saved.');
  }

  function onUpdatePassword(values: PasswordFormValues) {
    console.info('Updating password', values);
    toast.success('Password updated', 'Use your new password next time you sign in.');
    passwordForm.reset();
  }

  return (
    <>
      <TopBar title="Profile" />
      <main className="flex-1 bg-app-bg p-6">
        <h1 className="mb-6 text-2xl font-black text-navy">Admin Profile</h1>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
          <div className="space-y-4">
            <Card className="text-center">
              <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gold text-2xl font-black text-navy">
                AD
              </span>
              <p className="mt-3 text-xl font-black text-navy">{CURRENT_ADMIN.fullName}</p>
              <p className="text-sm text-text-muted">{CURRENT_ADMIN.role}</p>
              <p className="text-xs text-text-faint">{CURRENT_ADMIN.email}</p>
              <div className="mt-3 flex justify-center">
                <StatusBadge status="active" />
              </div>
            </Card>

            <button
              type="button"
              onClick={() => logout()}
              className="flex w-full items-center gap-2 rounded-control bg-danger-bg px-4 py-3 text-sm font-bold text-danger hover:bg-danger-bg/70"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Logout
            </button>
          </div>

          <div className="space-y-4">
            <Card>
              <CardEyebrow>Profile Information</CardEyebrow>
              <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="Full Name" error={profileForm.formState.errors.fullName?.message} {...profileForm.register('fullName')} />
                  <FormField label="Email Address" type="email" error={profileForm.formState.errors.email?.message} {...profileForm.register('email')} />
                  <FormField label="Phone Number" error={profileForm.formState.errors.phone?.message} {...profileForm.register('phone')} />
                  <FormField label="Department" error={profileForm.formState.errors.department?.message} {...profileForm.register('department')} />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" variant="primary" size="sm" isLoading={profileForm.formState.isSubmitting}>
                    Save Changes
                  </Button>
                  <Button type="button" variant="secondary" size="sm" onClick={() => profileForm.reset()}>
                    Discard
                  </Button>
                </div>
              </form>
            </Card>

            <Card>
              <CardEyebrow>Change Password</CardEyebrow>
              <form onSubmit={passwordForm.handleSubmit(onUpdatePassword)} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <FormField
                    label="Current Password"
                    type="password"
                    error={passwordForm.formState.errors.currentPassword?.message}
                    {...passwordForm.register('currentPassword')}
                  />
                  <FormField
                    label="New Password"
                    type="password"
                    error={passwordForm.formState.errors.newPassword?.message}
                    {...passwordForm.register('newPassword')}
                  />
                  <FormField
                    label="Confirm Password"
                    type="password"
                    error={passwordForm.formState.errors.confirmPassword?.message}
                    {...passwordForm.register('confirmPassword')}
                  />
                </div>
                <Button type="submit" variant="primary" size="sm" isLoading={passwordForm.formState.isSubmitting}>
                  <Lock className="h-3.5 w-3.5" aria-hidden />
                  Update Password
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}