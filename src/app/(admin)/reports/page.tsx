'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Flag } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { StatusBadge, type StatusTone } from '@/shared/ui/status-badge';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { useReportsList } from '@/features/reports/hooks/use-reports';
import type {
  ReportListItem,
  ReportPriority,
  ReportStatus,
  ReportTargetType,
} from '@/entities/report/model/types';

const PRIORITY_TONE: Record<ReportPriority, StatusTone> = { high: 'danger', normal: 'info', low: 'neutral' };
const SELECT_CLASS =
  'h-10 rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-3 text-sm text-navy';

export default function ReportsPage() {
  const [status, setStatus] = useState<ReportStatus | ''>('pending');
  const [priority, setPriority] = useState<ReportPriority | ''>('');
  const [targetType, setTargetType] = useState<ReportTargetType | ''>('');
  const [archived, setArchived] = useState(false);
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useReportsList({
    page,
    pageSize: 20,
    status: status || undefined,
    priority: priority || undefined,
    targetType: targetType || undefined,
    archived,
  });

  const columns: Column<ReportListItem>[] = [
    { key: 'reporter', header: 'Reporter', render: (r) => <span className="font-bold text-navy">{r.reporterName}</span> },
    { key: 'target', header: 'About', render: (r) => <span className="capitalize text-slate-600">{r.targetType}</span> },
    { key: 'summary', header: 'Report', render: (r) => <span className="text-slate-600">{r.summary}</span> },
    {
      key: 'priority',
      header: 'Priority',
      render: (r) => <StatusBadge status={r.priority} tone={PRIORITY_TONE[r.priority]} label={r.priority} />,
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'date',
      header: 'Received',
      render: (r) => <span className="text-slate-600">{new Date(r.createdAt).toLocaleDateString('en-US')}</span>,
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <Link
          href={`/reports/${r.id}`}
          className="inline-flex h-[34px] items-center justify-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy hover:bg-slate-200"
        >
          Review
        </Link>
      ),
    },
  ];

  return (
    <>
      <TopBar title="Reports" />
      <main className="flex-1 bg-app-bg p-6">
        <h1 className="mb-6 flex items-center gap-2 text-2xl font-black text-navy">
          <Flag className="h-5 w-5" aria-hidden />
          Reports
        </h1>
        <Card>
          <div className="flex flex-wrap gap-3">
            <select aria-label="Archive" className={SELECT_CLASS} value={archived ? 'archived' : 'inbox'} onChange={(e) => { setArchived(e.target.value === 'archived'); setPage(1); }}>
              <option value="inbox">Inbox</option>
              <option value="archived">Archived</option>
            </select>
            <select aria-label="Status" className={SELECT_CLASS} value={status} onChange={(e) => { setStatus(e.target.value as ReportStatus | ''); setPage(1); }}>
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
            </select>
            <select aria-label="Priority" className={SELECT_CLASS} value={priority} onChange={(e) => { setPriority(e.target.value as ReportPriority | ''); setPage(1); }}>
              <option value="">All priorities</option>
              <option value="high">High</option>
              <option value="normal">Normal</option>
              <option value="low">Low</option>
            </select>
            <select aria-label="Target" className={SELECT_CLASS} value={targetType} onChange={(e) => { setTargetType(e.target.value as ReportTargetType | ''); setPage(1); }}>
              <option value="">Everything</option>
              <option value="property">Properties</option>
              <option value="user">Users</option>
              <option value="resource">Resources</option>
              <option value="other">Other</option>
            </select>
          </div>
          {error && (
            <p role="alert" className="mt-4 rounded-control bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
              Could not load reports.
            </p>
          )}
          <div className="mt-4">
            <DataTable
              columns={columns}
              rows={data?.data ?? []}
              isLoading={isLoading}
              emptyMessage={archived ? 'No archived reports.' : 'No reports match these filters.'}
              pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
            />
          </div>
        </Card>
      </main>
    </>
  );
}
