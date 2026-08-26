'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Crown } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { StatusBadge } from '@/shared/ui/status-badge';
import { DetailField } from '@/shared/ui/detail-field';
import { PermissionMatrix } from '@/features/team/ui/permission-matrix';
import {
  useTeamMember,
  useUpdateAdminPermissions,
  useSuspendAdmin,
  useReactivateAdmin,
  useRemoveAdmin,
} from '@/features/team/hooks/use-team';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import { OwnerOnlyGuard } from '@/features/team/ui/owner-only-guard';
import type { TeamMember } from '@/entities/team-member/model/types';

function initials(name: string) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function TeamMemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: member, isLoading, error } = useTeamMember(id);

  if (isLoading) {
    return (
      <OwnerOnlyGuard>
        <TopBar title="Admin Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <div className="h-64 animate-pulse rounded-card bg-slate-100" />
        </main>
      </OwnerOnlyGuard>
    );
  }

  if (error || !member) {
    return (
      <OwnerOnlyGuard>
        <TopBar title="Admin Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <Card className="text-center">
            <p className="text-sm font-bold text-navy">
              {error instanceof ApiError ? error.message : "We couldn't find that admin."}
            </p>
          </Card>
        </main>
      </OwnerOnlyGuard>
    );
  }

  return (
    <OwnerOnlyGuard>
      <TopBar title="Admin Details" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb items={[{ label: 'Team & Access', href: '/team' }, { label: member.name }]} />
        {/* Keyed on member.id: when navigating between two admins' detail
            pages, this remounts the panel so its local `permissions` state
            initializes fresh from the new member instead of carrying over
            the previous admin's edits (or needing an effect to reset it). */}
        <TeamMemberDetailPanel key={member.id} member={member} />
      </main>
    </OwnerOnlyGuard>
  );
}

function TeamMemberDetailPanel({ member }: { member: TeamMember }) {
  const router = useRouter();
  const updatePermissions = useUpdateAdminPermissions();
  const suspend = useSuspendAdmin();
  const reactivate = useReactivateAdmin();
  const remove = useRemoveAdmin();

  const [permissions, setPermissions] = useState(member.permissions);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  const isOwner = member.role === 'owner';
  const isBusy = updatePermissions.isPending || suspend.isPending || reactivate.isPending || remove.isPending;
  const permissionsDirty = JSON.stringify([...permissions].sort()) !== JSON.stringify([...member.permissions].sort());

  async function handleSavePermissions() {
    setActionError(null);
    try {
      await updatePermissions.mutateAsync({ id: member.id, permissions });
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Could not update permissions.');
    }
  }

  async function handleToggleStatus() {
    setActionError(null);
    try {
      if (member.status === 'suspended') {
        await reactivate.mutateAsync(member.id);
      } else {
        await suspend.mutateAsync(member.id);
      }
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Could not update this admin.');
    }
  }

  async function handleRemove() {
    setActionError(null);
    try {
      await remove.mutateAsync(member.id);
      router.push('/team');
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Could not remove this admin.');
      setConfirmingRemove(false);
    }
  }

  return (
    <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
      <div className="space-y-4">
        <Card className="text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-navy text-2xl font-black text-white">
            {initials(member.name)}
          </span>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xl font-black text-navy">
            {member.name}
            {isOwner && <Crown className="h-4 w-4 text-gold" aria-label="Owner" />}
          </p>
          <p className="text-sm text-text-muted">{member.email}</p>
          <div className="mt-3 flex justify-center">
            <StatusBadge status={member.status} />
          </div>
        </Card>

        {isOwner ? (
          <Card>
            <p className="text-xs font-semibold text-text-muted">
              This is the protected Owner/Super Admin account. It cannot be suspended, removed, or edited from
              here, and no other admin can change it.
            </p>
          </Card>
        ) : (
          <Card className="space-y-3">
            {actionError && (
              <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
                {actionError}
              </p>
            )}
            <Button
              variant={member.status === 'suspended' ? 'primary' : 'danger'}
              className="w-full"
              onClick={handleToggleStatus}
              isLoading={suspend.isPending || reactivate.isPending}
              disabled={isBusy}
            >
              {member.status === 'suspended' ? 'Reactivate Admin' : 'Suspend Admin'}
            </Button>
            <p className="text-xs text-text-muted">
              Suspending or removing immediately revokes this admin&apos;s active sessions and access tokens.
            </p>

            {confirmingRemove ? (
              <div className="space-y-2 rounded-control bg-danger-bg p-3">
                <p className="text-xs font-bold text-danger">Remove {member.name} permanently?</p>
                <div className="flex gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    className="flex-1"
                    onClick={handleRemove}
                    isLoading={remove.isPending}
                  >
                    Confirm Remove
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    onClick={() => setConfirmingRemove(false)}
                    disabled={remove.isPending}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="danger"
                className="w-full"
                onClick={() => setConfirmingRemove(true)}
                disabled={isBusy}
              >
                Remove Admin
              </Button>
            )}
          </Card>
        )}
      </div>

      <div className="space-y-4">
        <Card>
          <CardEyebrow>Basic Information</CardEyebrow>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DetailField label="Email" value={member.email} />
            <DetailField label="Role" value={isOwner ? 'Owner' : 'Admin'} />
            <DetailField label="Invited" value={format(new Date(member.invitedAt), 'MMM d, yyyy')} />
            <DetailField
              label="Last Active"
              value={member.lastActiveAt ? format(new Date(member.lastActiveAt), 'MMM d, yyyy') : 'Never'}
            />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <CardEyebrow>Permissions</CardEyebrow>
            {!isOwner && permissionsDirty && (
              <Button size="sm" onClick={handleSavePermissions} isLoading={updatePermissions.isPending}>
                Save Changes
              </Button>
            )}
          </div>
          <div className="mt-4">
            {isOwner ? (
              <p className="text-sm font-semibold text-text-muted">
                The Owner account has full access to every section by default — permissions aren&apos;t
                restricted here.
              </p>
            ) : (
              <PermissionMatrix value={permissions} onChange={setPermissions} disabled={isBusy} />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
