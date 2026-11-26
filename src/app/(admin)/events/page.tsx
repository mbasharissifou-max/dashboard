'use client';

import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { ReasonDialog } from '@/shared/ui/reason-dialog';
import { Dialog } from '@/shared/ui/dialog';
import { DetailField } from '@/shared/ui/detail-field';
import { SearchInput } from '@/shared/ui/search-input';
import { StatusBadge } from '@/shared/ui/status-badge';
import { DataTable, type Column } from '@/shared/ui/data-table';
import {
  useApproveEvent,
  useDeleteEvent,
  useEvent,
  useEventAttendees,
  useEventsList,
  usePublishEvent,
  useRejectEvent,
  useUnpublishEvent,
} from '@/features/events/hooks/use-events';
import type { CommunityEventListItem, CommunityEventType, EventApprovalStatus } from '@/entities/event/model/types';
import { useHasPermission } from '@/shared/lib/use-permission';
import { attempt } from '@/shared/lib/attempt';
import { toast } from '@/shared/lib/toast';

const SELECT_CLASS = 'h-10 rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-3 text-sm text-navy';
const APPROVAL_TONE: Record<EventApprovalStatus, 'success' | 'warning' | 'danger'> = {
  approved: 'success',
  pending: 'warning',
  rejected: 'danger',
};
const fmt = (iso: string) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

function AttendeeList({ eventId }: { eventId: string }) {
  const { data, isLoading } = useEventAttendees(eventId);
  if (isLoading) return <div className="h-16 animate-pulse rounded-control bg-slate-100" />;
  if (!data || data.length === 0) return <p className="text-sm text-text-muted">Nobody has registered yet.</p>;
  return (
    <ul className="max-h-48 divide-y divide-[rgba(30,58,95,0.06)] overflow-y-auto rounded-control border border-[rgba(30,58,95,0.07)]">
      {data.map((a) => (
        <li key={a.userId} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
          <span className="min-w-0">
            <p className="truncate font-semibold text-navy">{a.name}</p>
            <p className="truncate text-xs text-text-muted">{a.email ?? 'No email'}</p>
          </span>
          <StatusBadge
            status={a.status}
            tone={a.status === 'confirmed' ? 'success' : a.status === 'pending' ? 'warning' : 'neutral'}
            label={a.status}
          />
        </li>
      ))}
    </ul>
  );
}

export default function EventsPage() {
  const [search, setSearch] = useState('');
  const [approval, setApproval] = useState<EventApprovalStatus | ''>('pending');
  const [type, setType] = useState<CommunityEventType | ''>('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const canManage = useHasPermission('events:manage');

  const { data, isLoading, error } = useEventsList({
    search,
    page,
    pageSize: 20,
    approvalStatus: approval || undefined,
    type: type || undefined,
  });
  const detail = useEvent(openId);
  const unpublish = useUnpublishEvent();
  const publish = usePublishEvent();
  const remove = useDeleteEvent();
  const approve = useApproveEvent();
  const reject = useRejectEvent();

  function close() {
    setOpenId(null);
    setConfirmDelete(false);
    setRejecting(false);
  }

  async function handleApprove(id: string) {
    const ok = await attempt(() => approve.mutateAsync(id), 'Could not approve');
    if (ok) toast.success('Event approved', 'It is now visible to military families.');
  }

  async function handleReject(id: string, reason: string) {
    const ok = await attempt(() => reject.mutateAsync({ id, reason }), 'Could not reject');
    if (ok) {
      toast.success('Event rejected', 'The creator was notified.');
      setRejecting(false);
    }
  }

  async function handleUnpublish(id: string) {
    const ok = await attempt(() => unpublish.mutateAsync(id), 'Could not unpublish');
    if (ok) toast.success('Event unpublished', 'It is no longer visible to military families.');
  }

  async function handlePublish(id: string) {
    const ok = await attempt(() => publish.mutateAsync(id), 'Could not publish');
    if (ok) toast.success('Event published', 'It is now visible to military families.');
  }

  async function handleDelete(id: string) {
    const ok = await attempt(() => remove.mutateAsync(id), 'Could not delete');
    if (ok) {
      toast.success('Event deleted');
      close();
    }
  }

  const columns: Column<CommunityEventListItem>[] = [
    { key: 'title', header: 'Title', render: (r) => <span className="font-bold text-navy">{r.title}</span> },
    { key: 'type', header: 'Type', render: (r) => <span className="capitalize text-slate-600">{r.type}</span> },
    { key: 'organizer', header: 'Created by', render: (r) => <span className="text-slate-600">{r.organizer}</span> },
    { key: 'base', header: 'Installation', render: (r) => <span className="text-slate-600">{r.installation}</span> },
    { key: 'date', header: 'Date', render: (r) => <span className="text-slate-600">{fmt(r.startsAt)}</span> },
    { key: 'going', header: 'Going', render: (r) => <span className="text-slate-600">{r.attendeeCount}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.approvalStatus} tone={APPROVAL_TONE[r.approvalStatus]} label={r.approvalStatus} />,
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <button
          type="button"
          onClick={() => setOpenId(r.id)}
          className="inline-flex h-[34px] items-center justify-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy hover:bg-slate-200"
        >
          View Details
        </button>
      ),
    },
  ];

  const ev = detail.data;

  return (
    <>
      <TopBar title="Events" />
      <main className="flex-1 bg-app-bg p-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-2xl font-black text-navy">
            <CalendarDays className="h-5 w-5" aria-hidden />
            Community Events &amp; Gatherings
          </h1>
        </div>
        <Card>
          <div className="flex flex-wrap gap-3">
            <div className="min-w-[220px] flex-1">
              <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search events..." />
            </div>
            <select aria-label="Status" className={SELECT_CLASS} value={approval} onChange={(e) => { setApproval(e.target.value as EventApprovalStatus | ''); setPage(1); }}>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="">All statuses</option>
            </select>
            <select aria-label="Type" className={SELECT_CLASS} value={type} onChange={(e) => { setType(e.target.value as CommunityEventType | ''); setPage(1); }}>
              <option value="">All types</option>
              <option value="event">Events</option>
              <option value="announcement">Gatherings</option>
            </select>
          </div>
          {error && (
            <p role="alert" className="mt-4 rounded-control bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
              Could not load events.
            </p>
          )}
          <div className="mt-4">
            <DataTable
              columns={columns}
              rows={data?.data ?? []}
              isLoading={isLoading}
              emptyMessage="No events match these filters."
              pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
            />
          </div>
        </Card>
      </main>

      <Dialog open={Boolean(openId)} onClose={close} title="Event Details" className="max-w-2xl">
        {detail.isLoading || !ev ? (
          <div className="h-40 animate-pulse rounded-card bg-slate-100" />
        ) : (
          <div className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
            <div>
              <h2 className="text-lg font-black text-navy">{ev.title}</h2>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{ev.description || 'No description.'}</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <DetailField label="Starts" value={fmt(ev.startsAt)} />
              <DetailField label="Ends" value={ev.endsAt ? fmt(ev.endsAt) : '—'} />
              <DetailField label="Location" value={ev.location || '—'} />
              <DetailField label="Installation" value={ev.installation} />
              <DetailField label="Organizer" value={ev.organizer} />
              <DetailField label="Organizer email" value={ev.organizerEmail || '—'} />
              <DetailField label="Going" value={ev.maxParticipants ? `${ev.attendeeCount} / ${ev.maxParticipants}` : ev.attendeeCount} />
              <DetailField
                label="Review status"
                value={<StatusBadge status={ev.approvalStatus} tone={APPROVAL_TONE[ev.approvalStatus]} label={ev.approvalStatus} />}
              />
              <DetailField label="Visibility" value={<span className="capitalize">{ev.status}</span>} />
            </div>
            {ev.approvalStatus === 'rejected' && ev.rejectionReason && (
              <div className="rounded-control bg-danger-bg px-3 py-2 text-sm text-danger">
                <p className="text-[10px] font-black uppercase tracking-wide">Rejection reason</p>
                <p className="mt-1 whitespace-pre-wrap font-semibold">{ev.rejectionReason}</p>
              </div>
            )}
            <div>
              <p className="mb-2 text-[10px] font-black uppercase tracking-wide text-text-muted">Attendees</p>
              <AttendeeList eventId={ev.id} />
            </div>
            {canManage && (
              <div className="flex flex-wrap justify-end gap-2">
                {ev.approvalStatus !== 'rejected' && (
                  <Button variant="danger" onClick={() => setRejecting(true)}>
                    Reject
                  </Button>
                )}
                {ev.approvalStatus !== 'approved' && (
                  <Button variant="primary" isLoading={approve.isPending} onClick={() => handleApprove(ev.id)}>
                    Approve
                  </Button>
                )}
                {ev.approvalStatus === 'approved' &&
                  (ev.status === 'published' ? (
                    <Button variant="secondary" isLoading={unpublish.isPending} onClick={() => handleUnpublish(ev.id)}>
                      Unpublish
                    </Button>
                  ) : (
                    <Button variant="secondary" isLoading={publish.isPending} onClick={() => handlePublish(ev.id)}>
                      Publish
                    </Button>
                  ))}
                <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                  Delete
                </Button>
              </div>
            )}
          </div>
        )}
      </Dialog>

      <ReasonDialog
        open={rejecting && Boolean(ev)}
        title="Reject event"
        description={ev ? `Tell the creator why "${ev.title}" cannot be published yet.` : undefined}
        confirmLabel="Reject event"
        isLoading={reject.isPending}
        onClose={() => setRejecting(false)}
        onConfirm={(reason) => ev && handleReject(ev.id, reason)}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this event?"
        description="It is removed permanently, along with its attendee list."
        confirmLabel="Delete"
        isLoading={remove.isPending}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => ev && handleDelete(ev.id)}
      />
    </>
  );
}
