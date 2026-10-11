'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card } from '@/shared/ui/card';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { useActivityLog } from '@/features/team/hooks/use-team';
import { OwnerOnlyGuard } from '@/features/team/ui/owner-only-guard';

export default function ActivityLogPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useActivityLog({ page, pageSize: 20 });

  const columns: Column<{ id: string; actorName: string; description: string; createdAt: string }>[] = [
    {
      key: 'actor',
      header: 'Actor',
      render: (entry) => <span className="font-black text-navy">{entry.actorName}</span>,
    },
    {
      key: 'activity',
      header: 'Activity',
      render: (entry) => <span className="text-slate-600">{entry.description}</span>,
    },
    {
      key: 'date',
      header: 'Date',
      render: (entry) => <span className="text-slate-600">{format(new Date(entry.createdAt), 'MMM d, yyyy h:mm a')}</span>,
    },
  ];

  return (
    <OwnerOnlyGuard>
      <TopBar title="Admin Activity Log" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb items={[{ label: 'Team & Access', href: '/team' }, { label: 'Activity Log' }]} />

        <h1 className="mb-6 mt-4 text-2xl font-black text-navy">Admin Activity Log</h1>

        <Card>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-control bg-slate-100" />
              ))}
            </div>
          ) : (
            <DataTable
              columns={columns}
              rows={data?.data ?? []}
              isLoading={isLoading}
              emptyMessage="No admin activity yet."
              pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
            />
          )}
        </Card>
      </main>
    </OwnerOnlyGuard>
  );
}
