'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, Phone, MapPin, Zap, Star, Clock, Pencil, Trash2, Power } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { useHasPermission } from '@/shared/lib/use-permission';
import { attempt } from '@/shared/lib/attempt';
import {
  useDeleteUtilityProvider,
  useUpdateUtilityProvider,
  useUtilityProvider,
} from '@/features/utility-providers/hooks/use-utility-providers';
import { ProviderFormDialog } from '@/features/utility-providers/ui/provider-form-dialog';
import { ApiError } from '@/infrastructure/api/errors/api-error';

export default function UtilityProviderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: provider, isLoading, error } = useUtilityProvider(id);
  const canManage = useHasPermission('utility_providers:manage');
  const update = useUpdateUtilityProvider();
  const remove = useDeleteUtilityProvider();
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState<'delete' | 'disable' | null>(null);

  if (isLoading) {
    return (
      <>
        <TopBar title="Provider Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <div className="h-64 animate-pulse rounded-card bg-slate-100" />
        </main>
      </>
    );
  }

  if (error || !provider) {
    return (
      <>
        <TopBar title="Provider Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <Card className="text-center">
            <p className="text-sm font-bold text-navy">
              {error instanceof ApiError ? error.message : "We couldn't find that provider."}
            </p>
          </Card>
        </main>
      </>
    );
  }

  return (
    <>
      <TopBar title="Provider Details" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb items={[{ label: 'Utility Providers', href: '/utility-providers' }, { label: provider.name }]} />

        <div className="mt-4 space-y-4">
          {canManage && (
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <Pencil className="h-3.5 w-3.5" aria-hidden />
                Edit
              </Button>
              {provider.status === 'active' ? (
                <Button variant="secondary" onClick={() => setConfirm('disable')}>
                  <Power className="h-3.5 w-3.5" aria-hidden />
                  Disable
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  isLoading={update.isPending}
                  onClick={() => attempt(() => update.mutateAsync({ id, input: { status: 'active' } }), 'Could not enable provider')}
                >
                  <Power className="h-3.5 w-3.5" aria-hidden />
                  Enable
                </Button>
              )}
              <Button variant="danger" onClick={() => setConfirm('delete')}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
                Delete
              </Button>
            </div>
          )}
          <Card>
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy text-white">
                <Zap className="h-7 w-7" aria-hidden />
              </span>
              <div>
                <span className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-navy">{provider.displayName}</h2>
                  {provider.verified && (
                    <span className="rounded-full bg-info-bg px-2.5 py-0.5 text-xs font-bold text-navy">
                      ✓ Verified
                    </span>
                  )}
                </span>
                <p className="mt-1 flex items-center gap-1 text-sm text-text-muted">
                  <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden />
                  {provider.rating} ({(provider.reviewCount / 1000).toFixed(1)}k reviews)
                </p>
                <div className="mt-2 flex gap-2">
                  {provider.militaryFriendly && (
                    <span className="rounded-full bg-warning-bg px-2.5 py-1 text-xs font-bold text-warning">
                      ★ Military Friendly
                    </span>
                  )}
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${provider.status === 'active' ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'}`}>
                    ● {provider.status === 'active' ? 'Active' : 'Disabled'}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <CardEyebrow>Provider Information</CardEyebrow>
            <div className="mt-4 space-y-4">
              <InfoRow icon={Globe} label="Website" value={provider.website} />
              <InfoRow icon={Phone} label="Phone" value={provider.phone} />
              <InfoRow icon={MapPin} label="Coverage Area" value={provider.coverageArea} />
              <InfoRow icon={Zap} label="Activation Time" value={provider.activationTime} />
            </div>
          </Card>

          <Card>
            <CardEyebrow>Setup Guide</CardEyebrow>
            <ol className="mt-4 space-y-4">
              {provider.setupGuide.map((step) => (
                <li key={step.step} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                    {step.step}
                  </span>
                  <span className="text-sm font-semibold text-navy">{step.label}</span>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex items-center gap-2 rounded-control bg-app-bg p-3 text-sm text-navy">
              <Clock className="h-4 w-4 shrink-0" aria-hidden />
              Estimated completion: <span className="font-bold">{provider.estimatedCompletion}</span>
            </div>
          </Card>
        </div>
      </main>

      <ProviderFormDialog
        open={editing}
        provider={provider}
        isSaving={update.isPending}
        onClose={() => setEditing(false)}
        onSubmit={async (input) => {
          await update.mutateAsync({ id, input });
          setEditing(false);
        }}
      />
      <ConfirmDialog
        open={confirm !== null}
        title={confirm === 'delete' ? 'Delete this provider?' : 'Disable this provider?'}
        description={
          confirm === 'delete'
            ? 'It is removed from the catalog permanently, along with its setup guide. Disable it instead to hide it without losing data.'
            : 'It is hidden from the app but kept here. You can enable it again any time.'
        }
        confirmLabel={confirm === 'delete' ? 'Delete' : 'Disable'}
        isLoading={update.isPending || remove.isPending}
        onClose={() => setConfirm(null)}
        onConfirm={async () => {
          const ok =
            confirm === 'delete'
              ? await attempt(() => remove.mutateAsync(id), 'Could not delete provider')
              : await attempt(() => update.mutateAsync({ id, input: { status: 'disabled' } }), 'Could not disable provider');
          if (!ok) return;
          setConfirm(null);
          if (confirm === 'delete') router.replace('/utility-providers');
        }}
      />
    </>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Globe; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-app-bg text-navy">
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <span>
        <p className="text-xs text-text-muted">{label}</p>
        <p className="text-sm font-bold text-navy">{value}</p>
      </span>
    </div>
  );
}