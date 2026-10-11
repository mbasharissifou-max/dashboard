'use client';

import { useState } from 'react';
import Link from 'next/link';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { StatusBadge } from '@/shared/ui/status-badge';
import { SearchInput } from '@/shared/ui/search-input';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { usePropertiesList } from '@/features/properties/hooks/use-properties';
import type { PropertyListItem } from '@/entities/property/model/types';

export default function PropertiesPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = usePropertiesList({ search, page, pageSize: 20 });

  const columns: Column<PropertyListItem>[] = [
    {
      key: 'title',
      header: 'Property',
      render: (row) => (
        <span>
          <p className="font-bold text-navy">{row.title}</p>
          <p className="text-xs text-text-muted">{row.cityState}</p>
        </span>
      ),
    },
    { key: 'landlord', header: 'Landlord', render: (row) => <span className="text-slate-600">{row.landlordName}</span> },
    {
      key: 'rent',
      header: 'Monthly Rent',
      render: (row) => <span className="font-semibold text-slate-600">${row.monthlyRent.toLocaleString()}</span>,
    },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <Link
          href={`/properties/${row.id}`}
          className="inline-flex h-[34px] items-center justify-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy hover:bg-slate-200"
        >
          View Details
        </Link>
      ),
    },
  ];

  return (
    <>
      <TopBar title="Properties" />
      <main className="flex-1 bg-app-bg p-6">
        <h1 className="mb-6 text-2xl font-black text-navy">Properties</h1>
        <Card>
          <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search properties..." />
          <div className="mt-4">
            <DataTable
              columns={columns}
              rows={data?.data ?? []}
              isLoading={isLoading}
              emptyMessage="No properties match your search."
              pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
            />
          </div>
        </Card>
      </main>
    </>
  );
}