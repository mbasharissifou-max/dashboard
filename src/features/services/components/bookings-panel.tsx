'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { SearchInput } from '@/shared/ui/search-input';
import { StatusBadge, type StatusTone } from '@/shared/ui/status-badge';
import { toast } from '@/shared/lib/toast';
import { hasPermission } from '@/shared/lib/permissions';
import {
  useAdminBookings,
  useBookingsSummary,
  useCancelBooking,
  useRefundBooking,
  useReleaseBooking,
} from '../hooks/use-services';
import type {
  AdminBooking,
  BookingStatus,
  PaymentStatus,
} from '../api/services-api';

const money = (n: number) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const date = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

const STATUS_OPTIONS: { value: '' | BookingStatus; label: string }[] = [
  { value: '', label: 'All statuses' },
  { value: 'pending', label: 'Awaiting payment' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'refunded', label: 'Refunded' },
];

const PAYMENT_OPTIONS: { value: '' | PaymentStatus; label: string }[] = [
  { value: '', label: 'All payments' },
  { value: 'pending', label: 'Unpaid' },
  { value: 'succeeded', label: 'Held by HouseOps' },
  { value: 'transferred', label: 'Paid to provider' },
  { value: 'partially_refunded', label: 'Partly refunded' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'disputed', label: 'Disputed' },
  { value: 'failed', label: 'Failed' },
];

const PAYMENT_LABEL: Record<PaymentStatus, { label: string; tone: StatusTone }> = {
  pending: { label: 'Unpaid', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
  succeeded: { label: 'Held', tone: 'info' },
  transferred: { label: 'Paid out', tone: 'success' },
  partially_refunded: { label: 'Partly refunded', tone: 'warning' },
  refunded: { label: 'Refunded', tone: 'neutral' },
  disputed: { label: 'Disputed', tone: 'danger' },
};

const STATUS_TONE: Record<BookingStatus, StatusTone> = {
  pending: 'warning',
  confirmed: 'info',
  completed: 'success',
  cancelled: 'neutral',
  refunded: 'neutral',
};

const HELD: PaymentStatus[] = ['succeeded', 'partially_refunded'];

function StatCard({ label, value, hint, accent }: { label: string; value: string; hint: string; accent?: string }) {
  return (
    <Card className="p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-text-muted">{label}</p>
      <p className={`mt-2 text-2xl font-black ${accent ?? 'text-navy'}`}>{value}</p>
      <p className="mt-1 text-xs text-text-muted">{hint}</p>
    </Card>
  );
}

type Action = 'refund' | 'cancel' | 'release';

export function BookingsPanel() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<'' | BookingStatus>('');
  const [paymentStatus, setPaymentStatus] = useState<'' | PaymentStatus>('');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [selected, setSelected] = useState<AdminBooking | null>(null);
  // false on the server and first paint, then the real permission (no hydration mismatch).
  const canManage = useSyncExternalStore(
    () => () => {},
    () => hasPermission('marketplace:manage'),
    () => false,
  );

  // Wait for typing to pause before searching.
  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const { data: summary } = useBookingsSummary();
  const { data, isLoading } = useAdminBookings({ page, status, paymentStatus, search: debounced });

  const columns: Column<AdminBooking>[] = [
    {
      key: 'service',
      header: 'Service',
      render: (b) => (
        <div>
          <p className="font-semibold text-navy">{b.listing?.title ?? 'Service'}</p>
          <p className="text-xs text-text-muted">{b.provider?.businessName}</p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (b) => (
        <div>
          <p className="text-navy">{b.customer?.name}</p>
          <p className="text-xs text-text-muted">{b.customer?.email}</p>
        </div>
      ),
    },
    { key: 'date', header: 'Booked for', render: (b) => date(b.scheduledDate) },
    {
      key: 'amount',
      header: 'Amount',
      render: (b) => (
        <div>
          <p className="font-semibold text-navy">{money(b.totalAmount)}</p>
          {b.refundedAmount > 0 && (
            <p className="text-xs text-danger">−{money(b.refundedAmount)} refunded</p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (b) => <StatusBadge status={b.status} tone={STATUS_TONE[b.status]} />,
    },
    {
      key: 'payment',
      header: 'Payment',
      render: (b) => (
        <StatusBadge
          status={b.paymentStatus}
          label={PAYMENT_LABEL[b.paymentStatus].label}
          tone={PAYMENT_LABEL[b.paymentStatus].tone}
        />
      ),
    },
    {
      key: 'open',
      header: '',
      className: 'text-right',
      render: (b) => (
        <Button variant="secondary" size="sm" onClick={() => setSelected(b)}>
          View
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Held by HouseOps"
          value={money(summary?.held ?? 0)}
          hint={`${summary?.inProgress ?? 0} in progress · ${summary?.awaitingConfirmation ?? 0} awaiting confirmation`}
          accent="text-info"
        />
        <StatCard
          label="Paid to providers"
          value={money(summary?.paidOut ?? 0)}
          hint="Sent through Stripe Connect"
          accent="text-success"
        />
        <StatCard
          label="HouseOps revenue"
          value={money(summary?.revenue ?? 0)}
          hint="Commission on paid-out bookings"
          accent="text-gold"
        />
        <StatCard
          label="Refunded"
          value={money(summary?.refunded ?? 0)}
          hint={summary?.disputed ? `${summary.disputed} disputed with the bank` : 'No open disputes'}
          accent={summary?.disputed ? 'text-danger' : 'text-navy'}
        />
      </div>

      <Card className="p-5">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex-1">
            <SearchInput value={search} onChange={setSearch} placeholder="Search service, provider or customer…" />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as '' | BookingStatus);
              setPage(1);
            }}
            className="rounded-lg border border-[rgba(30,58,95,0.12)] bg-white px-3 py-2 text-sm text-navy"
            aria-label="Filter by status"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value as '' | PaymentStatus);
              setPage(1);
            }}
            className="rounded-lg border border-[rgba(30,58,95,0.12)] bg-white px-3 py-2 text-sm text-navy"
            aria-label="Filter by payment"
          >
            {PAYMENT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          isLoading={isLoading}
          emptyMessage="No bookings match these filters."
          pagination={
            data
              ? { page: data.page, totalPages: data.totalPages, total: data.total, onPageChange: setPage }
              : undefined
          }
        />
      </Card>

      {selected && (
        <BookingDialog
          key={selected.id}
          booking={selected}
          canManage={canManage}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <span className="text-text-muted">{label}</span>
      <span className="text-right font-semibold text-navy">{value}</span>
    </div>
  );
}

function BookingDialog({
  booking,
  canManage,
  onClose,
}: {
  booking: AdminBooking;
  canManage: boolean;
  onClose: () => void;
}) {
  const refund = useRefundBooking();
  const cancel = useCancelBooking();
  const release = useReleaseBooking();
  const [action, setAction] = useState<Action | null>(null);
  const [reason, setReason] = useState('');
  const [amount, setAmount] = useState('');

  const b = booking;

  const paid = !!b.paidAt && b.status !== 'pending';
  const refundable = b.refundable;
  const canRefund = canManage && paid && refundable > 0 && b.paymentStatus !== 'disputed';
  const canCancel = canManage && (b.status === 'pending' || (paid && b.paymentStatus !== 'disputed' && b.status === 'confirmed'));
  const canRelease =
    canManage &&
    !b.releasedAt &&
    HELD.includes(b.paymentStatus) &&
    ['confirmed', 'completed'].includes(b.status) &&
    !!b.stripeChargeId;
  const busy = refund.isPending || cancel.isPending || release.isPending;

  async function submit() {
    try {
      if (action === 'refund') {
        const value = amount.trim() === '' ? undefined : Number(amount);
        if (value !== undefined && (!Number.isFinite(value) || value <= 0 || value > refundable)) {
          toast.error('Invalid amount', `Enter between $0.01 and ${money(refundable)}, or leave empty to refund everything.`);
          return;
        }
        await refund.mutateAsync({ id: b.id, amount: value, reason: reason.trim() });
        toast.success('Refund issued', 'The customer will see it on their card in a few days.');
      } else if (action === 'cancel') {
        await cancel.mutateAsync({ id: b.id, reason: reason.trim() });
        toast.success('Booking cancelled');
      } else if (action === 'release') {
        await release.mutateAsync(b.id);
        toast.success('Provider paid');
      }
      onClose();
    } catch (err) {
      toast.error('Action failed', (err as { message?: string })?.message);
    }
  }

  const needsReason = action === 'refund' || action === 'cancel';
  const confirmDisabled = busy || (needsReason && reason.trim().length < 3);

  return (
    <Dialog open onClose={onClose} title="Booking details" className="max-w-lg">
      <div className="space-y-4">
        <div>
          <p className="text-base font-bold text-navy">{b.listing?.title}</p>
          <p className="text-sm text-text-muted">
            {b.provider?.businessName} · {b.customer?.name}
          </p>
        </div>

        <div className="divide-y divide-[rgba(30,58,95,0.06)] rounded-lg border border-[rgba(30,58,95,0.08)] px-3">
          <Row label="Customer paid" value={money(b.totalAmount)} />
          <Row label={`HouseOps commission (${b.commissionRate}%)`} value={money(b.platformFee)} />
          <Row label="Provider's share" value={money(b.providerShareAfterRefunds)} />
          {b.refundedAmount > 0 && <Row label="Refunded" value={money(b.refundedAmount)} />}
          <Row label="Booked for" value={date(b.scheduledDate)} />
          <Row label="Paid" value={date(b.paidAt)} />
          <Row label="Marked done" value={date(b.completedAt)} />
          <Row
            label="Provider paid"
            value={b.releasedAt ? date(b.releasedAt) : b.autoReleaseAt ? `auto on ${date(b.autoReleaseAt)}` : '—'}
          />
          {b.cancelReason && <Row label="Reason" value={b.cancelReason} />}
          {b.notes && <Row label="Customer notes" value={b.notes} />}
          <Row label="Provider payouts" value={b.provider?.payoutStatus ?? '—'} />
        </div>

        {b.paymentStatus === 'disputed' && (
          <p className="rounded-lg bg-danger-bg p-3 text-sm font-semibold text-danger">
            The customer&apos;s bank opened a dispute. Payouts and refunds are paused: handle it in the Stripe
            dashboard.
          </p>
        )}

        {action ? (
          <div className="space-y-3 rounded-lg bg-slate-50 p-3">
            <p className="text-sm font-bold text-navy">
              {action === 'refund' && 'Refund the customer'}
              {action === 'cancel' && 'Cancel this booking'}
              {action === 'release' && 'Pay the provider now'}
            </p>
            {action === 'refund' && (
              <>
                <label className="block text-xs font-bold uppercase tracking-wide text-text-muted">
                  Amount (up to {money(refundable)}), leave empty for everything
                </label>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                  inputMode="decimal"
                  placeholder={refundable.toFixed(2)}
                  className="w-full rounded-lg border border-[rgba(30,58,95,0.12)] bg-white px-3 py-2 text-sm text-navy"
                />
                {b.releasedAt && (
                  <p className="text-xs text-warning">
                    The provider was already paid. Their share of this refund is taken back from them.
                  </p>
                )}
              </>
            )}
            {action === 'cancel' && b.status === 'confirmed' && (
              <p className="text-xs text-text-muted">The customer is refunded in full.</p>
            )}
            {needsReason && (
              <>
                <label className="block text-xs font-bold uppercase tracking-wide text-text-muted">
                  Reason (shown to the customer and provider)
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={2}
                  maxLength={300}
                  className="w-full rounded-lg border border-[rgba(30,58,95,0.12)] bg-white px-3 py-2 text-sm text-navy"
                />
              </>
            )}
            {action === 'release' && (
              <p className="text-xs text-text-muted">
                Sends {money(b.providerShareAfterRefunds)} to the provider now instead of waiting for the family to
                confirm. This can&apos;t be undone without a refund.
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" disabled={busy} onClick={() => setAction(null)}>
                Back
              </Button>
              <Button
                size="sm"
                variant={action === 'release' ? 'primary' : 'danger'}
                disabled={confirmDisabled}
                onClick={submit}
              >
                {busy ? 'Working…' : 'Confirm'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap justify-end gap-2">
            {canRelease && (
              <Button size="sm" onClick={() => setAction('release')}>
                Pay provider now
              </Button>
            )}
            {canRefund && (
              <Button size="sm" variant="secondary" onClick={() => setAction('refund')}>
                Refund…
              </Button>
            )}
            {canCancel && (
              <Button size="sm" variant="danger" onClick={() => setAction('cancel')}>
                Cancel booking
              </Button>
            )}
            {!canManage && (
              <p className="text-xs text-text-muted">You can view bookings but not change them.</p>
            )}
          </div>
        )}
      </div>
    </Dialog>
  );
}
