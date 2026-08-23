'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { useInstallations } from '@/features/installations/hooks/use-installations';
import type { Installation } from '@/entities/installation/model/types';

export default function InstallationsPage() {
  const { data, isLoading } = useInstallations();

  const columns: Column<Installation>[] = [
    {
      key: 'name',
      header: 'Installation',
      render: (row) => (
        <span>
          <p className="font-bold text-navy">{row.name}</p>
          <p className="text-xs text-text-muted">{row.branch}</p>
        </span>
      ),
    },
    { key: 'city', header: 'City', render: (row) => <span className="text-slate-600">{row.city}</span> },
    { key: 'resources', header: 'Resources', render: (row) => <span className="font-semibold text-navy">{row.resourceCount}</span> },
    { key: 'briefings', header: 'Briefings', render: (row) => <span className="font-semibold text-navy">{row.briefingCount}</span> },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <Link
          href={`/installations/${row.id}`}
          className="inline-flex h-[34px] items-center justify-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy hover:bg-slate-200"
        >
          View Details
        </Link>
      ),
    },
  ];

  return (
    <>
      <TopBar title="Installation Management" />
      <main className="flex-1 bg-app-bg p-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-black text-navy">Installation Management</h1>
          <button
            type="button"
            className="flex items-center gap-2 rounded-control bg-navy px-4 py-2.5 text-sm font-bold text-white hover:bg-navy/90"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Add Installation
          </button>
        </div>
        <Card>
          <DataTable columns={columns} rows={data ?? []} isLoading={isLoading} emptyMessage="No installations yet." />
        </Card>
      </main>
    </>
  );
}
