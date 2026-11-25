'use client';

import { useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { MapPin, Users as UsersIcon, Check, X, Plus } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { ReasonDialog } from '@/shared/ui/reason-dialog';
import { SearchInput } from '@/shared/ui/search-input';
import { StatusBadge } from '@/shared/ui/status-badge';
import { Tabs } from '@/shared/ui/tabs';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { attempt } from '@/shared/lib/attempt';
import { useHasPermission } from '@/shared/lib/use-permission';
import {
  useApproveJob,
  useCareerEvents,
  useCreateJob,
  useDeleteCareerEvent,
  useJobListings,
  useRejectJob,
} from '@/features/employment/hooks/use-employment';
import { JobFormDialog } from '@/features/employment/ui/job-form-dialog';
import { CareerEventDialog } from '@/features/employment/ui/career-event-dialog';
import type { JobListingListItem, ClearanceLevel, CareerEvent, JobStatus } from '@/entities/employment/model/types';

const TAB_OPTIONS = [
  { value: 'jobs', label: 'Job Listings' },
  { value: 'events', label: 'Career Events' },
];

const CLEARANCE_STYLES: Record<ClearanceLevel, string> = {
  None: 'bg-slate-100 text-slate-500',
  Secret: 'bg-info-bg text-navy',
  'Top Secret': 'bg-warning-bg text-warning',
};

const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  pending: 'Pending review',
  active: 'Active',
  draft: 'Draft / sent back',
  expired: 'Expired',
};

const SELECT_CLASS = 'h-11 rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-3 text-sm text-navy';

function JobListingsTable({ canManage }: { canManage: boolean }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<JobStatus | ''>('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const { data, isLoading } = useJobListings({ page, pageSize: 20, search, status: status || undefined });
  const approve = useApproveJob();
  const reject = useRejectJob();
  const busy = approve.isPending || reject.isPending;

  const columns: Column<JobListingListItem>[] = [
    {
      key: 'position',
      header: 'Position',
      render: (row) => (
        <span>
          <p className="font-bold text-navy">{row.position}</p>
          <p className="text-xs text-text-muted">{row.company}</p>
        </span>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (row) => (
        <span className="flex items-center gap-1 text-slate-600">
          <MapPin className="h-3.5 w-3.5 text-text-faint" aria-hidden />
          {row.location}
        </span>
      ),
    },
    { key: 'salary', header: 'Salary', render: (row) => <span className="font-semibold text-navy">{row.salaryRange}</span> },
    { key: 'type', header: 'Type', render: (row) => <span className="text-slate-600">{row.employmentType}</span> },
    {
      key: 'clearance',
      header: 'Clearance',
      render: (row) => (
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${CLEARANCE_STYLES[row.clearance]}`}>
          {row.clearance}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) =>
        row.status ? <StatusBadge status={row.status} label={JOB_STATUS_LABELS[row.status] ?? row.status} /> : <span className="text-text-faint">—</span>,
    },
    {
      key: 'posted',
      header: 'Posted',
      render: (row) => <span className="text-slate-600">{format(new Date(row.postedAt), 'MMM d, yyyy')}</span>,
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <span className="flex items-center gap-2">
          <Link
            href={`/job-listings/${row.id}`}
            className="inline-flex h-[34px] items-center justify-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy hover:bg-slate-200"
          >
            Details
          </Link>
          {canManage && row.status === 'pending' && (
            <>
              <Button
                size="sm"
                onClick={() => attempt(() => approve.mutateAsync(row.id), 'Could not approve')}
                disabled={busy}
              >
                <Check className="h-3.5 w-3.5" aria-hidden />
                Approve
              </Button>
              <Button size="sm" variant="danger" onClick={() => setRejectingId(row.id)} disabled={busy}>
                <X className="h-3.5 w-3.5" aria-hidden />
                Reject
              </Button>
            </>
          )}
        </span>
      ),
    },
  ];

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="min-w-[220px] flex-1">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search by position or company..."
          />
        </div>
        <select
          aria-label="Status"
          className={SELECT_CLASS}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as JobStatus | '');
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {(Object.keys(JOB_STATUS_LABELS) as JobStatus[]).map((s) => (
            <option key={s} value={s}>
              {JOB_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>
      <DataTable
        columns={columns}
        rows={data?.data ?? []}
        isLoading={isLoading}
        emptyMessage="No job listings match these filters."
        pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
      />
      <ReasonDialog
        open={rejectingId !== null}
        title="Send this job back"
        description="The reason is saved with the listing and sent to the poster, if there is one."
        confirmLabel="Send Back"
        isLoading={reject.isPending}
        onClose={() => setRejectingId(null)}
        onConfirm={async (reason) => {
          if (!rejectingId) return;
          const ok = await attempt(() => reject.mutateAsync({ id: rejectingId, reason }), 'Could not reject');
          if (ok) setRejectingId(null);
        }}
      />
    </>
  );
}

function CareerEventsTable({
  canManage,
  onEdit,
}: {
  canManage: boolean;
  onEdit: (event: CareerEvent) => void;
}) {
  const { data, isLoading } = useCareerEvents();
  const remove = useDeleteCareerEvent();
  const [deleting, setDeleting] = useState<CareerEvent | null>(null);

  const columns: Column<CareerEvent>[] = [
    { key: 'name', header: 'Event', render: (row) => <span className="font-bold text-navy">{row.name}</span> },
    {
      key: 'date',
      header: 'Date',
      render: (row) => <span className="text-slate-600">{format(new Date(row.date), 'MMM d, yyyy h:mm a')}</span>,
    },
    { key: 'location', header: 'Location', render: (row) => <span className="text-slate-600">{row.location}</span> },
    {
      key: 'attendees',
      header: 'Attendees',
      render: (row) => (
        <span className="flex items-center gap-1 font-semibold text-navy">
          <UsersIcon className="h-3.5 w-3.5 text-text-faint" aria-hidden />
          {row.attendees}
        </span>
      ),
    },
    ...(canManage
      ? [
          {
            key: 'action',
            header: 'Action',
            render: (row: CareerEvent) => (
              <span className="flex items-center gap-2">
                <Button size="sm" variant="secondary" onClick={() => onEdit(row)}>
                  Edit
                </Button>
                <Button size="sm" variant="danger" onClick={() => setDeleting(row)}>
                  Delete
                </Button>
              </span>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <DataTable
        columns={columns}
        rows={data ?? []}
        isLoading={isLoading}
        emptyMessage="No career events yet."
        clientPagination={{ pageSize: 20 }}
      />
      <ConfirmDialog
        open={deleting !== null}
        title="Delete this career event?"
        description={deleting?.name}
        confirmLabel="Delete"
        isLoading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          const ok = await attempt(() => remove.mutateAsync(deleting.id), 'Could not delete');
          if (ok) setDeleting(null);
        }}
      />
    </>
  );
}

export default function JobListingsPage() {
  const [tab, setTab] = useState('jobs');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [eventDialog, setEventDialog] = useState<CareerEvent | 'new' | null>(null);
  const createJob = useCreateJob();
  const canManage = useHasPermission('job_listings:manage');

  return (
    <>
      <TopBar title={tab === 'jobs' ? 'Job Listings' : 'Career Events'} />
      <main className="flex-1 bg-app-bg p-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-black text-navy">Spouse Employment Management</h1>
          {canManage && tab === 'jobs' && (
            <Button onClick={() => setIsCreateOpen(true)} className="bg-gold font-bold text-navy hover:bg-gold/90">
              <Plus className="mr-2 h-4 w-4" />
              Post Spouse Job
            </Button>
          )}
          {canManage && tab === 'events' && (
            <Button onClick={() => setEventDialog('new')} className="bg-gold font-bold text-navy hover:bg-gold/90">
              <Plus className="mr-2 h-4 w-4" />
              New Career Event
            </Button>
          )}
        </div>
        <Card>
          <Tabs options={TAB_OPTIONS} value={tab} onChange={setTab} />
          <div className="mt-4">
            {tab === 'jobs' && <JobListingsTable canManage={canManage} />}
            {tab === 'events' && <CareerEventsTable canManage={canManage} onEdit={setEventDialog} />}
          </div>
        </Card>

        <JobFormDialog
          open={isCreateOpen}
          isSaving={createJob.isPending}
          onClose={() => setIsCreateOpen(false)}
          onSubmit={async (dto) => {
            await createJob.mutateAsync({ ...dto, applicationDeadline: dto.applicationDeadline ?? undefined, expiresAt: dto.expiresAt ?? undefined });
            setIsCreateOpen(false);
          }}
        />
        <CareerEventDialog
          open={eventDialog !== null}
          event={eventDialog === 'new' ? null : eventDialog}
          onClose={() => setEventDialog(null)}
        />
      </main>
    </>
  );
}
