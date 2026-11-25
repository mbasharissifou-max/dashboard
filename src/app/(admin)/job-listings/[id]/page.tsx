'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Star, Briefcase, Clock, Monitor, Building2, MapPin, DollarSign, Award, GraduationCap, Check, X, Pencil, Trash2 } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { StatusBadge } from '@/shared/ui/status-badge';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { ReasonDialog } from '@/shared/ui/reason-dialog';
import { useHasPermission } from '@/shared/lib/use-permission';
import { attempt } from '@/shared/lib/attempt';
import {
  useJobListing,
  useApproveJob,
  useRejectJob,
  useUpdateJob,
  useDeleteJob,
} from '@/features/employment/hooks/use-employment';
import { JobFormDialog } from '@/features/employment/ui/job-form-dialog';
import { ApplicantsCard } from '@/features/employment/ui/applicants-card';
import { ApiError } from '@/infrastructure/api/errors/api-error';

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending review',
  active: 'Active',
  draft: 'Draft / sent back',
  expired: 'Expired',
};

export default function JobListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const canManage = useHasPermission('job_listings:manage');
  const updateJob = useUpdateJob();
  const deleteJob = useDeleteJob();
  const [editing, setEditing] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { data: job, isLoading, error } = useJobListing(id);
  const approve = useApproveJob();
  const reject = useRejectJob();
  const [actionError, setActionError] = useState<string | null>(null);
  const isBusy = approve.isPending || reject.isPending;

  async function handleApprove() {
    setActionError(null);
    try {
      await approve.mutateAsync(id);
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Could not approve this job.');
    }
  }

  async function handleReject(reason: string) {
    setActionError(null);
    try {
      await reject.mutateAsync({ id, reason });
      setRejecting(false);
    } catch (e) {
      setRejecting(false);
      setActionError(e instanceof ApiError ? e.message : 'Could not reject this job.');
    }
  }

  if (isLoading) {
    return (
      <>
        <TopBar title="Job Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <div className="h-64 animate-pulse rounded-card bg-slate-100" />
        </main>
      </>
    );
  }

  if (error || !job) {
    return (
      <>
        <TopBar title="Job Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <Card className="text-center">
            <p className="text-sm font-bold text-navy">
              {error instanceof ApiError ? error.message : "We couldn't find that job listing."}
            </p>
          </Card>
        </main>
      </>
    );
  }

  return (
    <>
      <TopBar title="Job Details" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb items={[{ label: 'Job Listings', href: '/job-listings' }, { label: job.position }]} />

        <div className="mt-4 space-y-4">
          <Card>
            <div className="flex items-start gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy text-white">
                <Briefcase className="h-7 w-7" aria-hidden />
              </span>
              <div>
                <span className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-navy">{job.company}</h2>
                  {job.verified && (
                    <span className="rounded-full bg-info-bg px-2.5 py-0.5 text-xs font-bold text-navy">✓ Verified</span>
                  )}
                </span>
                <p className="mt-0.5 text-sm text-text-muted">{job.position}</p>
                {job.status && (
                  <span className="mt-2 inline-block">
                    <StatusBadge status={job.status} label={STATUS_LABELS[job.status] ?? job.status} />
                  </span>
                )}
                <p className="mt-1 flex items-center gap-1 text-sm text-text-muted">
                  <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden />
                  {job.rating} ({job.reviewCount} reviews)
                </p>
                <div className="mt-2 flex gap-2">
                  {job.remote && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">Remote</span>
                  )}
                  {job.militaryFriendly && (
                    <span className="rounded-full bg-warning-bg px-2.5 py-1 text-xs font-bold text-warning">
                      ★ Military Friendly
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {canManage && (
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <Pencil className="h-3.5 w-3.5" aria-hidden />
                Edit
              </Button>
              <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
                Delete
              </Button>
            </div>
          )}

          {(job.status === 'pending' || job.rejectionReason) && (
            <Card className="space-y-3">
              <CardEyebrow>Review</CardEyebrow>
              {actionError && (
                <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
                  {actionError}
                </p>
              )}
              {job.status === 'pending' ? (
                <div className="flex flex-wrap gap-2">
                  <Button onClick={handleApprove} isLoading={approve.isPending} disabled={isBusy}>
                    <Check className="h-3.5 w-3.5" aria-hidden />
                    Approve
                  </Button>
                  <Button variant="danger" onClick={() => setRejecting(true)} isLoading={reject.isPending} disabled={isBusy}>
                    <X className="h-3.5 w-3.5" aria-hidden />
                    Reject
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-text-muted">
                  Last review note: <span className="font-semibold text-navy">{job.rejectionReason}</span>
                </p>
              )}
            </Card>
          )}

          <Card>
            <CardEyebrow>Job Information</CardEyebrow>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoRow icon={Briefcase} label="Position" value={job.position} />
              <InfoRow icon={Clock} label="Employment Type" value={job.employmentType} />
              <InfoRow icon={Monitor} label="Work Mode" value={job.workMode} />
              <InfoRow icon={Building2} label="Industry" value={job.industry} />
              <InfoRow icon={MapPin} label="Location" value={job.location} />
              <InfoRow icon={DollarSign} label="Salary" value={job.salaryRange} />
              <InfoRow icon={Award} label="Experience" value={job.experience} />
              <InfoRow icon={GraduationCap} label="Qualification" value={job.qualification} />
            </div>
          </Card>

          <Card>
            <CardEyebrow>About This Job</CardEyebrow>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{job.about}</p>
          </Card>

          <ApplicantsCard jobId={id} canManage={canManage} />

          <Card>
            <CardEyebrow>Benefits &amp; Perks</CardEyebrow>
            <div className="mt-3 flex flex-wrap gap-2">
              {job.benefits.map((b) => (
                <span key={b} className="rounded-full bg-app-bg px-3 py-1.5 text-xs font-semibold text-navy">
                  {b}
                </span>
              ))}
            </div>
          </Card>
        </div>
      </main>

      <JobFormDialog
        open={editing}
        initial={job.form}
        isSaving={updateJob.isPending}
        onClose={() => setEditing(false)}
        onSubmit={async (dto) => {
          await updateJob.mutateAsync({ id, dto });
          setEditing(false);
        }}
      />
      <ReasonDialog
        open={rejecting}
        title="Send this job back"
        description="The reason is saved with the listing and sent to the poster, if there is one."
        confirmLabel="Send Back"
        isLoading={reject.isPending}
        onClose={() => setRejecting(false)}
        onConfirm={handleReject}
      />
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this job listing?"
        description="Its applications are deleted too. This cannot be undone."
        confirmLabel="Delete"
        isLoading={deleteJob.isPending}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          const ok = await attempt(() => deleteJob.mutateAsync(id), 'Could not delete job');
          if (ok) router.replace('/job-listings');
        }}
      />
    </>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Briefcase; label: string; value: string }) {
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