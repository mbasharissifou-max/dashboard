'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { DetailField } from '@/shared/ui/detail-field';
import { StatusBadge } from '@/shared/ui/status-badge';
import {
  useAddReportNote,
  useArchiveReport,
  useReport,
  useReportAction,
  useResolveReport,
} from '@/features/reports/hooks/use-reports';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { useHasPermission } from '@/shared/lib/use-permission';
import type { ReportAction } from '@/entities/report/model/types';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import { toast } from '@/shared/lib/toast';

export default function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: report, isLoading, error } = useReport(id);
  const addNote = useAddReportNote(id);
  const resolve = useResolveReport(id);
  const archive = useArchiveReport(id);
  const takeAction = useReportAction(id);
  const [note, setNote] = useState('');
  const [pendingAction, setPendingAction] = useState<ReportAction | null>(null);
  const [confirmResolve, setConfirmResolve] = useState(false);
  const canManage = useHasPermission('reports:manage');

  if (isLoading) {
    return (
      <>
        <TopBar title="Report" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <div className="h-64 animate-pulse rounded-card bg-slate-100" />
        </main>
      </>
    );
  }

  if (error || !report) {
    return (
      <>
        <TopBar title="Report" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <Card className="text-center">
            <p className="text-sm font-bold text-navy">
              {error instanceof ApiError ? error.message : "We couldn't find that report."}
            </p>
          </Card>
        </main>
      </>
    );
  }

  async function handleNote(event: React.FormEvent) {
    event.preventDefault();
    const title = note.trim();
    if (!title) return;
    try {
      await addNote.mutateAsync(title);
      setNote('');
      toast.success('Note added');
    } catch (e) {
      toast.error('Could not add note', e instanceof ApiError ? e.message : undefined);
    }
  }

  async function handleResolve() {
    try {
      await resolve.mutateAsync();
      toast.success('Report resolved');
      setConfirmResolve(false);
    } catch (e) {
      toast.error('Could not resolve report', e instanceof ApiError ? e.message : undefined);
    }
  }

  async function handleArchive() {
    try {
      await archive.mutateAsync(!report?.archivedAt);
      toast.success(report?.archivedAt ? 'Report restored' : 'Report archived');
    } catch (e) {
      toast.error('Could not update report', e instanceof ApiError ? e.message : undefined);
    }
  }

  async function handleAction() {
    if (!pendingAction) return;
    try {
      await takeAction.mutateAsync({ action: pendingAction });
      toast.success(pendingAction === 'suspend_user' ? 'User suspended' : 'Listing removed', 'The report was marked resolved.');
      setPendingAction(null);
    } catch (e) {
      setPendingAction(null);
      toast.error('Could not complete the action', e instanceof ApiError ? e.message : undefined);
    }
  }

  return (
    <>
      <TopBar title="Report" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb items={[{ label: 'Reports', href: '/reports' }, { label: `Report from ${report.reporterName}` }]} />
        <div className="mt-4 space-y-4">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <StatusBadge status={report.status} />
                <StatusBadge status={report.priority} tone={report.priority === 'high' ? 'danger' : 'neutral'} label={`${report.priority} priority`} />
              </div>
              {canManage && (
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={handleArchive} isLoading={archive.isPending}>
                    {report.archivedAt ? 'Restore from archive' : 'Archive'}
                  </Button>
                  {report.status === 'pending' && (
                    <Button onClick={() => setConfirmResolve(true)} isLoading={resolve.isPending}>Mark resolved</Button>
                  )}
                </div>
              )}
            </div>
            <p className="mt-4 whitespace-pre-wrap text-sm text-navy">{report.description}</p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <DetailField label="Reporter" value={report.reporterName} />
              <DetailField label="Reporter email" value={report.reporterEmail || '—'} />
              <DetailField label="About" value={<span className="capitalize">{report.targetType}</span>} />
            </div>
          </Card>

          <Card>
            <CardEyebrow>Reported Item</CardEyebrow>
            {!report.target || !report.target.id ? (
              <p className="mt-3 text-sm text-text-muted">This report does not point at a specific item.</p>
            ) : !report.target.exists ? (
              <p className="mt-3 text-sm text-text-muted">The reported {report.target.type} no longer exists (it may have been deleted).</p>
            ) : (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-bold text-navy">
                  <span className="capitalize">{report.target.type}</span>: {report.target.label}
                  {report.target.status && <span className="ml-2 text-xs font-semibold text-text-muted">({report.target.status})</span>}
                </p>
                <div className="flex flex-wrap gap-2">
                  {report.target.type === 'property' && (
                    <Link href={`/properties/${report.target.id}`} className="inline-flex h-[34px] items-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy hover:bg-slate-200">
                      View listing
                    </Link>
                  )}
                  {report.target.type === 'user' && (
                    <Link href={`/users/${report.target.id}`} className="inline-flex h-[34px] items-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy hover:bg-slate-200">
                      View user
                    </Link>
                  )}
                </div>
              </div>
            )}
            {canManage && report.target?.exists && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-[rgba(30,58,95,0.06)] pt-4">
                <p className="w-full text-xs text-text-muted">Taking action also marks this report resolved.</p>
                {report.target.type !== 'other' && (
                  <Button variant="danger" size="sm" onClick={() => setPendingAction('suspend_user')}>
                    {report.target.type === 'user' ? 'Suspend user' : report.target.type === 'property' ? 'Suspend landlord' : 'Suspend poster'}
                  </Button>
                )}
                {(report.target.type === 'property' || report.target.type === 'resource') && (
                  <Button variant="danger" size="sm" onClick={() => setPendingAction('remove_listing')}>
                    {report.target.type === 'property' ? 'Remove listing' : 'Remove resource'}
                  </Button>
                )}
              </div>
            )}
          </Card>

          <Card>
            <CardEyebrow>Timeline</CardEyebrow>
            <ol className="mt-4 space-y-3">
              {report.timeline.map((entry) => (
                <li key={entry.id} className="rounded-control bg-app-bg p-3">
                  <p className="text-sm font-bold text-navy">{entry.title}</p>
                  <p className="mt-1 text-xs text-text-muted">
                    {entry.actor} · {new Date(entry.occurredAt).toLocaleString('en-US')}
                  </p>
                </li>
              ))}
              {report.timeline.length === 0 && <li className="text-sm text-text-muted">No activity yet.</li>}
            </ol>
            {canManage && (
              <form onSubmit={handleNote} className="mt-4 flex gap-2">
                <input
                  className="h-10 flex-1 rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-3 text-sm text-navy"
                  placeholder="Add a note to the timeline…"
                  value={note}
                  maxLength={200}
                  onChange={(e) => setNote(e.target.value)}
                />
                <Button type="submit" isLoading={addNote.isPending} disabled={!note.trim()}>Add</Button>
              </form>
            )}
          </Card>
        </div>
      </main>

      <ConfirmDialog
        open={confirmResolve}
        title="Mark this report resolved?"
        description="The person who filed it is notified."
        confirmLabel="Mark resolved"
        variant="primary"
        isLoading={resolve.isPending}
        onClose={() => setConfirmResolve(false)}
        onConfirm={handleResolve}
      />
      <ConfirmDialog
        open={pendingAction !== null}
        title={pendingAction === 'suspend_user' ? 'Suspend this account?' : 'Remove this item?'}
        description={
          pendingAction === 'suspend_user'
            ? 'They are signed out everywhere and cannot sign in until reactivated. The report is marked resolved.'
            : 'The listing is taken down and the report is marked resolved.'
        }
        confirmLabel={pendingAction === 'suspend_user' ? 'Suspend' : 'Remove'}
        isLoading={takeAction.isPending}
        onClose={() => setPendingAction(null)}
        onConfirm={handleAction}
      />
    </>
  );
}
