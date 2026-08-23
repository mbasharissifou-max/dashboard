'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Zap } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { StatusBadge } from '@/shared/ui/status-badge';
import { SearchInput } from '@/shared/ui/search-input';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { useUtilityProvidersList } from '@/features/utility-providers/hooks/use-utility-providers';
import type { UtilityProviderListItem } from '@/entities/utility-provider/model/types';

function initials(name: string) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function UtilityProvidersPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useUtilityProvidersList({ search });

  const columns: Column<UtilityProviderListItem>[] = [
    {
      key: 'provider',
      header: 'Provider',
      render: (row) => (
        <span className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
            {initials(row.name)}
          </span>
          <span className="font-bold text-navy">{row.name}</span>
        </span>
      ),
    },
    { key: 'type', header: 'Type', render: (row) => <span className="text-slate-600">{row.type}</span> },
    { key: 'coverage', header: 'Coverage', render: (row) => <span className="text-slate-600">{row.coverage}</span> },
    {
      key: 'discount',
      header: 'Mil. Discount',
      render: (row) => <span className="text-slate-600">{row.militaryDiscount}</span>,
    },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <Link
          href={`/utility-providers/${row.id}`}
          className="inline-flex h-[34px] items-center justify-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy hover:bg-slate-200"
        >
          View Details
        </Link>
      ),
    },
  ];

  return (
    <>
      <TopBar title="Utility Providers" />
      <main className="flex-1 bg-app-bg p-6">
        <h1 className="mb-6 flex items-center gap-2 text-2xl font-black text-navy">
          <Zap className="h-5 w-5" aria-hidden />
          Utility Providers
        </h1>
        <Card>
          <SearchInput value={search} onChange={setSearch} placeholder="Search providers..." />
          <div className="mt-4">
            <DataTable columns={columns} rows={data?.data ?? []} isLoading={isLoading} emptyMessage="No providers match your search." />
          </div>
        </Card>
      </main>
    </>
  );
}
