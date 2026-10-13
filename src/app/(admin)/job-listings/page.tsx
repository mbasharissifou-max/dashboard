'use client';

import { useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { GraduationCap, Award, MapPin, Users as UsersIcon, Check, X } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { StatusBadge } from '@/shared/ui/status-badge';
import { toast } from '@/shared/lib/toast';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import { Tabs } from '@/shared/ui/tabs';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { EmptyState } from '@/shared/ui/empty-state';
import { useJobListings, useCareerEvents, useApproveJob, useRejectJob } from '@/features/employment/hooks/use-employment';
import type { JobListingListItem, ClearanceLevel, CareerEvent, JobStatus } from '@/entities/employment/model/types';

const TAB_OPTIONS = [
  { value: 'jobs', label: 'Job Listings' },
  { value: 'events', label: 'Career Events' },
  { value: 'training', label: 'Training' },
  { value: 'certifications', label: 'Certifications' },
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

function JobListingsTable() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useJobListings({ page, pageSize: 20 });
  const approve = useApproveJob();
  const reject = useRejectJob();
  const busy = approve.isPending || reject.isPending;

  async function handleApprove(id: string) {
    try {
      await approve.mutateAsync(id);
    } catch (e) {
      toast.error('Could not approve', e instanceof ApiError ? e.message : 'Please try again.');
    }
  }

  async function handleReject(id: string) {
    const reason = window.prompt('Why is this job being sent back? (the partner will see this)', 'Please review the details and publish again.');
    if (reason === null) return; // cancelled
    if (!reason.trim()) {
      toast.error('A reason is required');
      return;
    }
    try {
      await reject.mutateAsync({ id, reason: reason.trim() });
    } catch (e) {
      toast.error('Could not reject', e instanceof ApiError ? e.message : 'Please try again.');
    }
  }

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
          {row.status === 'pending' && (
            <>
              <Button size="sm" onClick={() => handleApprove(row.id)} disabled={busy}>
                <Check className="h-3.5 w-3.5" aria-hidden />
                Approve
              </Button>
              <Button size="sm" variant="danger" onClick={() => handleReject(row.id)} disabled={busy}>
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
    <DataTable
      columns={columns}
      rows={data?.data ?? []}
      isLoading={isLoading}
      emptyMessage="No job listings yet."
      pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
    />
  );
}

function CareerEventsTable() {
  const { data, isLoading } = useCareerEvents();

  const columns: Column<CareerEvent>[] = [
    { key: 'name', header: 'Event', render: (row) => <span className="font-bold text-navy">{row.name}</span> },
    {
      key: 'date',
      header: 'Date',
      render: (row) => <span className="text-slate-600">{format(new Date(row.date), 'MMM d, yyyy')}</span>,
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
    {
      key: 'action',
      header: 'Action',
      render: () => (
        <span className="inline-flex h-[34px] items-center justify-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy">
          View Details
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={data ?? []}
      isLoading={isLoading}
      emptyMessage="No career events yet."
      clientPagination={{ pageSize: 20 }}
    />
  );
}

export default function JobListingsPage() {
  const [tab, setTab] = useState('jobs');

  return (
    <>
      <TopBar title={tab === 'jobs' ? 'Job Listings' : tab === 'events' ? 'Career Events' : 'Spouse Employment'} />
      <main className="flex-1 bg-app-bg p-6">
        <h1 className="mb-6 text-2xl font-black text-navy">Spouse Employment</h1>
        <Card>
          <Tabs options={TAB_OPTIONS} value={tab} onChange={setTab} />
          <div className="mt-4">
            {tab === 'jobs' && <JobListingsTable />}
            {tab === 'events' && <CareerEventsTable />}
            {tab === 'training' && (
              <EmptyState
                icon={GraduationCap}
                title="No training programs yet"
                description="Training content hasn't been added to this workspace yet."
              />
            )}
            {tab === 'certifications' && (
              <EmptyState
                icon={Award}
                title="No certifications yet"
                description="Certification content hasn't been added to this workspace yet."
              />
            )}
          </div>
        </Card>
      </main>
    </>
  );
}