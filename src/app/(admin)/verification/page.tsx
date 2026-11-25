'use client';

import { useState } from 'react';
import Link from 'next/link';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { Tabs } from '@/shared/ui/tabs';
import { StatusBadge } from '@/shared/ui/status-badge';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { useVerificationsList } from '@/features/verification/hooks/use-verifications';
import type { VerificationListItem, VerificationType } from '@/entities/verification/model/types';
import { format } from 'date-fns';

const TAB_OPTIONS = [
  { value: 'landlord', label: 'Landlord Verifications' },
  { value: 'service_provider', label: 'Service Provider Verifications' },
];

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function VerificationListPage() {
  const [tab, setTab] = useState<VerificationType>('landlord');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useVerificationsList({ type: tab, page, pageSize: 20 });

  const columns: Column<VerificationListItem>[] = [
    {
      key: 'applicant',
      header: 'Applicant',
      render: (row) => (
        <span className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
            {initials(row.applicantName)}
          </span>
          <span className="font-bold text-navy">{row.applicantName}</span>
        </span>
      ),
    },
    {
      key: 'business',
      header: 'Business',
      render: (row) => <span className="text-slate-600">{row.businessName}</span>,
    },
    {
      key: 'submitted',
      header: 'Submitted',
      render: (row) => (
        <span className="text-slate-600">{format(new Date(row.submittedAt), 'MMM d, yyyy')}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <Link
          href={`/verification/${row.id}`}
          className="inline-flex h-[34px] items-center justify-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy hover:bg-slate-200"
        >
          View Details
        </Link>
      ),
    },
  ];

  return (
    <>
      <TopBar title="Verification Management" />
      <main className="flex-1 bg-app-bg p-6">
        <h1 className="mb-6 text-2xl font-black text-navy">Verification Management</h1>
        <Card className="p-5">
          <Tabs options={TAB_OPTIONS} value={tab} onChange={(v) => { setTab(v as VerificationType); setPage(1); }} />
          <div className="mt-4">
            <DataTable
              columns={columns}
              rows={data?.data ?? []}
              isLoading={isLoading}
              emptyMessage="No verifications in this category yet."
              pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
            />
          </div>
        </Card>
      </main>
    </>
  );
}