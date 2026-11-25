'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2 } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card } from '@/shared/ui/card';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { DetailField } from '@/shared/ui/detail-field';
import { useHasPermission } from '@/shared/lib/use-permission';
import { attempt } from '@/shared/lib/attempt';
import {
  useDeleteInstallation,
  useInstallation,
  useInstallationDetail,
  useInstallationResources,
} from '@/features/installations/hooks/use-installations';
import {
  BriefingsCard,
  EditInstallationDialog,
  OfficesCard,
  ResourcesCard,
} from '@/features/installations/ui/installation-editors';
import { ApiError } from '@/infrastructure/api/errors/api-error';

export default function InstallationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: installation, isLoading, error } = useInstallation(id);
  const editable = useInstallationDetail(id);
  const resources = useInstallationResources(id);
  const remove = useDeleteInstallation();
  const canManage = useHasPermission('installations:manage');
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isLoading) {
    return (
      <>
        <TopBar title="Installation Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <div className="h-64 animate-pulse rounded-card bg-slate-100" />
        </main>
      </>
    );
  }

  if (error || !installation) {
    return (
      <>
        <TopBar title="Installation Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <Card className="text-center">
            <p className="text-sm font-bold text-navy">
              {error instanceof ApiError ? error.message : "We couldn't find that installation."}
            </p>
          </Card>
        </main>
      </>
    );
  }

  const detail = editable.data;

  return (
    <>
      <TopBar title="Installation Details" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb items={[{ label: 'Installations', href: '/installations' }, { label: installation.name }]} />

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_240px]">
          <div className="space-y-4">
            <Card>
              <h2 className="text-xl font-black text-navy">{installation.name}</h2>
              <p className="text-sm text-text-muted">
                {installation.city} · {installation.branch}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-control bg-app-bg p-4 text-center">
                  <p className="text-2xl font-black text-navy">{installation.resourceCount}</p>
                  <p className="text-xs text-text-muted">Resources</p>
                </div>
                <div className="rounded-control bg-app-bg p-4 text-center">
                  <p className="text-2xl font-black text-navy">{installation.briefingCount}</p>
                  <p className="text-xs text-text-muted">Briefings</p>
                </div>
              </div>
              {detail && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <DetailField label="Address" value={detail.address || '—'} />
                  <DetailField label="Gate hours" value={detail.hoursFrom || detail.hoursTo ? `${detail.hoursFrom || '?'} - ${detail.hoursTo || '?'}` : '—'} />
                  <DetailField label="Gate delay" value={detail.gateDelayMinutes === null ? '—' : `${detail.gateDelayMinutes} min`} />
                  <DetailField label="Emergency number" value={detail.emergencyNumber || '—'} />
                  <DetailField label="Website" value={detail.website || '—'} />
                  <DetailField label="GPS" value={detail.gpsCoordinates || '—'} />
                </div>
              )}
              {detail?.notes && <p className="mt-4 whitespace-pre-wrap text-sm text-slate-600">{detail.notes}</p>}
            </Card>

            <ResourcesCard
              installationId={id}
              resources={resources.data ?? []}
              isLoading={resources.isLoading}
              canManage={canManage}
            />

            <OfficesCard installationId={id} offices={detail?.offices ?? []} canManage={canManage} />

            <BriefingsCard installationId={id} briefings={installation.housingBriefings} canManage={canManage} />
          </div>

          {canManage && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="flex w-full items-center justify-center gap-2 rounded-control border border-navy px-4 py-2.5 text-sm font-bold text-navy hover:bg-navy/5"
              >
                <Pencil className="h-4 w-4" aria-hidden />
                Edit Installation
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="flex w-full items-center justify-center gap-2 rounded-control bg-danger-bg px-4 py-2.5 text-sm font-bold text-danger hover:bg-danger-bg/70"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
                Delete Installation
              </button>
            </div>
          )}
        </div>
      </main>

      <EditInstallationDialog open={editing} detail={detail} onClose={() => setEditing(false)} />
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this installation?"
        description="Its offices and briefings are deleted too. Resources stay but lose their installation link. This cannot be undone."
        confirmLabel="Delete"
        isLoading={remove.isPending}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          const ok = await attempt(() => remove.mutateAsync(id), 'Could not delete installation');
          if (ok) router.replace('/installations');
        }}
      />
    </>
  );
}
