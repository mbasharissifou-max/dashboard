'use client';

import { useState } from 'react';
import { Check, X, Trash2, ShieldAlert } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { ReasonDialog } from '@/shared/ui/reason-dialog';
import {
  useApproveProperty,
  useRejectProperty,
  useRemoveProperty,
  useSuspendLandlord,
} from '../hooks/use-properties';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import type { PropertyStatus } from '@/entities/property/model/types';

export function PropertyActionBar({
  propertyId,
  status,
  onRemoved,
}: {
  propertyId: string;
  status: PropertyStatus;
  onRemoved: () => void;
}) {
  const approve = useApproveProperty();
  const reject = useRejectProperty();
  const remove = useRemoveProperty();
  const suspendLandlord = useSuspendLandlord();
  const [rejecting, setRejecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const [confirmingSuspend, setConfirmingSuspend] = useState(false);

  const isBusy = approve.isPending || reject.isPending || remove.isPending || suspendLandlord.isPending;

  // Only offer the decisions that would actually change something.
  const canApprove = status !== 'approved';
  const canReject = status !== 'rejected';

  async function run(action: () => Promise<unknown>) {
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'That action could not be completed.');
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
          {error}
        </p>
      )}

      <div className={`grid gap-3 ${canApprove && canReject ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {canApprove && (
        <Button variant="primary" onClick={() => run(() => approve.mutateAsync(propertyId))} isLoading={approve.isPending} disabled={isBusy}>
          <Check className="h-4 w-4" aria-hidden /> Approve
        </Button>
        )}
        {canReject && (
        <Button variant="danger" onClick={() => setRejecting(true)} isLoading={reject.isPending} disabled={isBusy}>
          <X className="h-4 w-4" aria-hidden /> Reject
        </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {confirmingRemove ? (
          <div className="flex flex-wrap items-center gap-2 rounded-control bg-danger-bg p-2 sm:col-span-2">
            <p className="min-w-[140px] flex-1 text-xs font-semibold text-danger">Remove this listing permanently?</p>
            <Button
              variant="danger"
              size="sm"
              isLoading={remove.isPending}
              onClick={() =>
                run(async () => {
                  await remove.mutateAsync(propertyId);
                  onRemoved();
                })
              }
            >
              Confirm
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setConfirmingRemove(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingRemove(true)}
            disabled={isBusy}
            className="flex items-center justify-center gap-2 rounded-control bg-warning-bg px-4 py-2.5 text-sm font-bold text-warning hover:bg-warning-bg/70 disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4 shrink-0" aria-hidden /> Remove Listing
          </button>
        )}

        {!confirmingRemove &&
          (confirmingSuspend ? (
            <div className="flex flex-wrap items-center gap-2 rounded-control bg-danger-bg p-2">
              <p className="min-w-[100px] flex-1 text-xs font-semibold text-danger">Suspend landlord?</p>
              <Button
                variant="danger"
                size="sm"
                isLoading={suspendLandlord.isPending}
                onClick={() => run(() => suspendLandlord.mutateAsync(propertyId))}
              >
                Confirm
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setConfirmingSuspend(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingSuspend(true)}
              disabled={isBusy}
              className="flex items-center justify-center gap-2 rounded-control bg-danger-bg px-4 py-2.5 text-sm font-bold text-danger hover:bg-danger-bg/70 disabled:opacity-60"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden /> Suspend Landlord
            </button>
          ))}
      </div>
      <ReasonDialog
        open={rejecting}
        title="Reject this listing"
        description="The landlord is notified and sees this reason."
        confirmLabel="Reject Listing"
        isLoading={reject.isPending}
        onClose={() => setRejecting(false)}
        onConfirm={(reason) =>
          run(async () => {
            await reject.mutateAsync({ id: propertyId, reason });
            setRejecting(false);
          })
        }
      />
    </div>
  );
}
