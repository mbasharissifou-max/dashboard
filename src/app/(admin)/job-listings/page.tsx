'use client';

import { useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { GraduationCap, Award, MapPin, Users as UsersIcon, Check, X, Plus } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { StatusBadge } from '@/shared/ui/status-badge';
import { toast } from '@/shared/lib/toast';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import { Tabs } from '@/shared/ui/tabs';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { EmptyState } from '@/shared/ui/empty-state';
import { useJobListings, useCareerEvents, useApproveJob, useRejectJob, useCreateJob } from '@/features/employment/hooks/use-employment';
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
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const createJobMut = useCreateJob();

  // Create form state
  const [position, setPosition] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState<'remote' | 'hybrid' | 'onsite'>('hybrid');
  const [employmentType, setEmploymentType] = useState<'full_time' | 'part_time' | 'contract'>('full_time');
  const [salaryMin, setSalaryMin] = useState<number>(55000);
  const [salaryMax, setSalaryMax] = useState<number>(75000);
  const [clearance, setClearance] = useState<'none' | 'secret' | 'top_secret'>('none');
  const [about, setAbout] = useState('');
  const [isMilitaryFriendly, setIsMilitaryFriendly] = useState(true);

  async function handleCreateJob(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createJobMut.mutateAsync({
        position,
        company,
        location,
        workMode,
        employmentType,
        salaryMin: Number(salaryMin),
        salaryMax: Number(salaryMax),
        clearance,
        about,
        isMilitaryFriendly,
        benefits: ['Healthcare', '401(k) Match', 'Paid Parental Leave'],
      });
      setIsCreateOpen(false);
      setPosition('');
      setCompany('');
      setLocation('');
      setAbout('');
    } catch (err: any) {
      toast.error('Failed to create job', err?.message);
    }
  }

  return (
    <>
      <TopBar title={tab === 'jobs' ? 'Job Listings' : tab === 'events' ? 'Career Events' : 'Spouse Employment'} />
      <main className="flex-1 bg-app-bg p-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-black text-navy">Spouse Employment Management</h1>
          {tab === 'jobs' && (
            <Button
              onClick={() => setIsCreateOpen(true)}
              className="bg-gold font-bold text-navy hover:bg-gold/90"
            >
              <Plus className="mr-2 h-4 w-4" />
              Post Spouse Job
            </Button>
          )}
        </div>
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

        {/* Modal: Create Spouse Job */}
        <Dialog
          open={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          title="Post New Spouse Job Opportunity"
        >
          <form onSubmit={handleCreateJob} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-navy">Position Title</label>
                <input
                  type="text"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="e.g. Remote Financial Analyst"
                  className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-navy">Company / Organization</label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Defense Health Partners"
                  className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-navy">Work Mode</label>
                <select
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as any)}
                  className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                >
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">On-site</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-navy">Type</label>
                <select
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value as any)}
                  className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                >
                  <option value="full_time">Full-time</option>
                  <option value="part_time">Part-time</option>
                  <option value="contract">Contract</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-navy">Clearance</label>
                <select
                  value={clearance}
                  onChange={(e) => setClearance(e.target.value as any)}
                  className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                >
                  <option value="none">None</option>
                  <option value="secret">Secret</option>
                  <option value="top_secret">Top Secret</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-navy">Salary Min ($)</label>
                <input
                  type="number"
                  step="1000"
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(parseInt(e.target.value))}
                  className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-navy">Salary Max ($)</label>
                <input
                  type="number"
                  step="1000"
                  value={salaryMax}
                  onChange={(e) => setSalaryMax(parseInt(e.target.value))}
                  className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-navy">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Fort Liberty, NC or Remote"
                className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-navy">Job Description & Qualifications</label>
              <textarea
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                rows={3}
                placeholder="Describe role responsibilities, military spouse preferences, schedules..."
                className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                required
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="milFriendly"
                checked={isMilitaryFriendly}
                onChange={(e) => setIsMilitaryFriendly(e.target.checked)}
                className="h-4 w-4 rounded border-border-subtle text-gold focus:ring-gold"
              />
              <label htmlFor="milFriendly" className="text-xs font-semibold text-navy">
                Military Spouse & Veteran Friendly Employer
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createJobMut.isPending}
                className="bg-gold font-bold text-navy hover:bg-gold/90"
              >
                {createJobMut.isPending ? 'Publishing...' : 'Publish Job Listing'}
              </Button>
            </div>
          </form>
        </Dialog>
      </main>
    </>
  );
}