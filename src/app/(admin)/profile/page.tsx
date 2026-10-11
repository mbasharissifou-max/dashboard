'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, LogOut, Lock } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { FormField } from '@/shared/ui/form-field';
import { StatusBadge } from '@/shared/ui/status-badge';
import { toast } from '@/shared/lib/toast';
import { logout } from '@/shared/lib/auth';
import { getSession } from '@/shared/lib/session';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import { useChangePassword, useUpdateProfile, useUploadProfilePhoto } from '@/features/auth/hooks/use-auth';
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
  avatarUrl: '',
};

export default function ProfilePage() {
  const [admin, setAdmin] = useState(CURRENT_ADMIN);
  const updateProfile = useUpdateProfile();
  const uploadProfilePhoto = useUploadProfilePhoto();
  const changePassword = useChangePassword();
  const photoInputRef = useRef<HTMLInputElement>(null);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: CURRENT_ADMIN.fullName,
      email: CURRENT_ADMIN.email,
      phone: CURRENT_ADMIN.phone,
      department: CURRENT_ADMIN.department,
      avatarUrl: CURRENT_ADMIN.avatarUrl,
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  // Show the signed-in admin instead of placeholder text.
  useEffect(() => {
    const session = getSession();
    if (!session) return;
    const next = {
      ...CURRENT_ADMIN,
      fullName: session.name,
      email: session.email,
      role: session.role === 'owner' ? 'Super Administrator' : 'Administrator',
      avatarUrl: session.avatarUrl ?? '',
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the session only exists in the browser
    setAdmin(next);
    profileForm.reset({
      fullName: next.fullName,
      email: next.email,
      phone: CURRENT_ADMIN.phone,
      department: CURRENT_ADMIN.department,
      avatarUrl: next.avatarUrl,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSaveProfile(values: ProfileFormValues) {
    try {
      await updateProfile.mutateAsync({ name: values.fullName, avatarUrl: values.avatarUrl || undefined });
      setAdmin((prev) => ({ ...prev, fullName: values.fullName, avatarUrl: values.avatarUrl }));
    } catch (e) {
      toast.error('Could not save', e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
  }

  async function onUpdatePassword(values: PasswordFormValues) {
    try {
      await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      passwordForm.reset();
    } catch (e) {
      toast.error('Could not update password', e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
  }

  async function onPhotoSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Invalid photo', 'Please choose a JPG, PNG, or WebP image.');
      return;
    }
    try {
      const result = await uploadProfilePhoto.mutateAsync(file);
      setAdmin((prev) => ({ ...prev, avatarUrl: result.avatarUrl }));
    } catch (e) {
      toast.error('Could not upload photo', e instanceof ApiError ? e.message : 'Please try again.');
    }
  }

  return (
    <>
      <TopBar title="Profile" />
      <main className="flex-1 bg-app-bg p-6">
        <h1 className="mb-6 text-2xl font-black text-navy">Admin Profile</h1>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
          <div className="space-y-4">
            <Card className="text-center">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                disabled={uploadProfilePhoto.isPending}
                className="group relative mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-gold text-2xl font-black text-navy disabled:opacity-60"
                aria-label="Upload profile photo"
              >
                {admin.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={admin.avatarUrl} alt={`${admin.fullName} profile`} className="h-full w-full object-cover" />
                ) : admin.fullName
                    .split(' ')
                    .map((part) => part.charAt(0))
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                <span className="absolute inset-0 flex items-center justify-center bg-navy/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Camera className="h-5 w-5" aria-hidden />
                </span>
                <span className="absolute bottom-0 right-0 flex h-6 w-6 translate-x-1 translate-y-1 items-center justify-center rounded-full border-2 border-white bg-navy text-white">
                  <Camera className="h-3 w-3" aria-hidden />
                </span>
              </button>
              <input ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onPhotoSelected} />
              <p className="mt-3 text-xl font-black text-navy">{admin.fullName}</p>
              <p className="text-sm text-text-muted">{admin.role}</p>
              <p className="text-xs text-text-faint">{admin.email}</p>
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
                  <FormField label="Profile Photo URL" placeholder="https://..." error={profileForm.formState.errors.avatarUrl?.message} {...profileForm.register('avatarUrl')} />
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