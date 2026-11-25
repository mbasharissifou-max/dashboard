'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { StatusBadge } from '@/shared/ui/status-badge';
import { attempt } from '@/shared/lib/attempt';
import { useJobApplicants, useSetApplicationStatus } from '../hooks/use-employment';
import type { ApplicationStatus } from '@/entities/employment/model/types';

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: 'applied', label: 'Applied' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'rejected', label: 'Rejected' },
];

const TONE: Record<string, 'neutral' | 'info' | 'success' | 'danger'> = {
  applied: 'neutral',
  reviewed: 'info',
  shortlisted: 'success',
  rejected: 'danger',
};

export function ApplicantsCard({ jobId, canManage }: { jobId: string; canManage: boolean }) {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useJobApplicants(jobId, { page, pageSize: 20 });
  const setStatus = useSetApplicationStatus(jobId);

  return (
    <Card>
      <CardEyebrow>Applicants {data ? `(${data.total})` : ''}</CardEyebrow>
      {isLoading ? (
        <div className="mt-3 h-20 animate-pulse rounded-control bg-slate-100" />
      ) : !data || data.data.length === 0 ? (
        <p className="mt-3 text-sm text-text-muted">Nobody has applied yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-[rgba(30,58,95,0.06)]">
          {data.data.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="min-w-0 text-sm">
                <p className="font-bold text-navy">{a.applicant.name}</p>
                <p className="truncate text-xs text-text-muted">
                  {[a.applicant.email, a.applicant.phone].filter(Boolean).join(' · ')}
                </p>
                <p className="text-xs text-text-faint">Applied {format(new Date(a.appliedAt), 'MMM d, yyyy')}</p>
                {a.note && <p className="mt-1 max-w-xl whitespace-pre-wrap text-xs text-slate-600">{a.note}</p>}
              </span>
              {canManage ? (
                <select
                  aria-label={`Status for ${a.applicant.name}`}
                  value={a.status}
                  disabled={setStatus.isPending}
                  onChange={(e) =>
                    attempt(
                      () => setStatus.mutateAsync({ applicationId: a.id, status: e.target.value as ApplicationStatus }),
                      'Could not update application',
                    )
                  }
                  className="h-9 rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-2 text-xs font-bold text-navy"
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                  {!STATUS_OPTIONS.some((o) => o.value === a.status) && <option value={a.status}>{a.status}</option>}
                </select>
              ) : (
                <StatusBadge status={a.status} tone={TONE[a.status] ?? 'neutral'} />
              )}
            </li>
          ))}
        </ul>
      )}
      {data && data.totalPages > 1 && (
        <div className="mt-3 flex items-center justify-between text-xs text-text-muted">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="font-bold text-navy disabled:opacity-40">
            Previous
          </button>
          <span>
            Page {page} of {data.totalPages}
          </span>
          <button type="button" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="font-bold text-navy disabled:opacity-40">
            Next
          </button>
        </div>
      )}
    </Card>
  );
}
