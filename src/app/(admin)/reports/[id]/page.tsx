'use client';

import { use, useEffect, useState } from 'react';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { DetailField } from '@/shared/ui/detail-field';
import { StatusBadge } from '@/shared/ui/status-badge';
import { useAddReportNote, useReport, useResolveReport } from '@/features/reports/hooks/use-reports';
import { hasPermission } from '@/shared/lib/permissions';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import { toast } from '@/shared/lib/toast';

export default function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: report, isLoading, error } = useReport(id);
  const addNote = useAddReportNote(id);
  const resolve = useResolveReport(id);
  const [note, setNote] = useState('');
  const [canManage, setCanManage] = useState(false);

  useEffect(() => {
    setCanManage(hasPermission('properties:manage'));
  }, []);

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
    } catch (e) {
      toast.error('Could not resolve report', e instanceof ApiError ? e.message : undefined);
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
              {canManage && report.status === 'pending' && (
                <Button onClick={handleResolve} isLoading={resolve.isPending}>Mark resolved</Button>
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
    </>
  );
}
