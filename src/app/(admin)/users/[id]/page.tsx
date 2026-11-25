'use client';

import { use, useState } from 'react';
import { format } from 'date-fns';
import { CheckCircle2, XCircle } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { StatusBadge } from '@/shared/ui/status-badge';
import { DetailField } from '@/shared/ui/detail-field';
import { useUser, useSuspendUser, useReactivateUser } from '@/features/users/hooks/use-users';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { useHasPermission } from '@/shared/lib/use-permission';
import { ApiError } from '@/infrastructure/api/errors/api-error';

function initials(name: string) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: user, isLoading, error } = useUser(id);
  const suspend = useSuspendUser();
  const reactivate = useReactivateUser();
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const canManage = useHasPermission('users:manage');

  async function handleToggleStatus() {
    setActionError(null);
    try {
      if (user?.status === 'suspended') {
        await reactivate.mutateAsync(id);
      } else {
        await suspend.mutateAsync(id);
      }
      setConfirming(false);
    } catch (e) {
      setConfirming(false);
      setActionError(e instanceof ApiError ? e.message : 'Could not update this user.');
    }
  }

  if (isLoading) {
    return (
      <>
        <TopBar title="User Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <div className="h-64 animate-pulse rounded-card bg-slate-100" />
        </main>
      </>
    );
  }

  if (error || !user) {
    return (
      <>
        <TopBar title="User Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <Card className="text-center">
            <p className="text-sm font-bold text-navy">
              {error instanceof ApiError ? error.message : "We couldn't find that user."}
            </p>
          </Card>
        </main>
      </>
    );
  }

  const isBusy = suspend.isPending || reactivate.isPending;

  return (
    <>
      <TopBar title="User Details" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb items={[{ label: 'Users', href: '/users' }, { label: user.name }]} />

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
          <div className="space-y-4">
            <Card className="text-center">
              <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-navy text-2xl font-black text-white">
                {initials(user.name)}
              </span>
              <p className="mt-3 text-xl font-black text-navy">{user.name}</p>
              <p className="text-sm text-text-muted">{user.role}</p>
              <div className="mt-3 flex justify-center">
                <StatusBadge status={user.status} />
              </div>
            </Card>

            <Card className="space-y-3">
              {actionError && (
                <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
                  {actionError}
                </p>
              )}
              {canManage && (
                <Button
                  variant={user.status === 'suspended' ? 'primary' : 'danger'}
                  className="w-full"
                  onClick={() => (user.status === 'suspended' ? handleToggleStatus() : setConfirming(true))}
                  isLoading={isBusy}
                >
                  {user.status === 'suspended' ? 'Reactivate User' : 'Suspend User'}
                </Button>
              )}
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardEyebrow>Basic Information</CardEyebrow>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DetailField label="Email" value={user.email} />
                <DetailField label="Phone" value={user.phone} />
                <DetailField label="Role" value={user.role} />
                <DetailField label="Joined" value={format(new Date(user.joinedAt), 'MMM d, yyyy')} />
              </div>
            </Card>

            <Card>
              <CardEyebrow>Verification Status</CardEyebrow>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div
                  className={`flex items-center gap-2 rounded-control p-3 text-sm font-bold ${
                    user.emailVerified ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'
                  }`}
                >
                  {user.emailVerified ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  Email {user.emailVerified ? 'Verified' : 'Not Verified'}
                </div>
                <div
                  className={`flex items-center gap-2 rounded-control p-3 text-sm font-bold ${
                    user.idVerified ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'
                  }`}
                >
                  {user.idVerified ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  ID {user.idVerified ? 'Verified' : 'Not Verified'}
                </div>
              </div>
            </Card>

            <Card>
              <CardEyebrow>Recent Activity</CardEyebrow>
              <ul className="mt-3 divide-y divide-[rgba(30,58,95,0.06)]">
                {user.recentActivity.map((item) => (
                  <li key={item.id} className="flex items-center justify-between py-3">
                    <span className="flex items-center gap-3 text-sm font-semibold text-navy">
                      <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
                      {item.text}
                    </span>
                    <span className="text-xs text-text-faint">{item.time}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </main>

      <ConfirmDialog
        open={confirming}
        title={`Suspend ${user.name}?`}
        description="They are signed out everywhere and cannot sign in until you reactivate them."
        confirmLabel="Suspend"
        isLoading={suspend.isPending}
        onClose={() => setConfirming(false)}
        onConfirm={handleToggleStatus}
      />
    </>
  );
}