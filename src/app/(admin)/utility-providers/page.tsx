'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Zap } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { StatusBadge } from '@/shared/ui/status-badge';
import { SearchInput } from '@/shared/ui/search-input';
import { DataTable, type Column } from '@/shared/ui/data-table';
import {
  useCreateUtilityProvider,
  useUtilityProvidersList,
} from '@/features/utility-providers/hooks/use-utility-providers';
import { ProviderFormDialog } from '@/features/utility-providers/ui/provider-form-dialog';
import type { UtilityProviderListItem } from '@/entities/utility-provider/model/types';
import { useHasPermission } from '@/shared/lib/use-permission';
import { toast } from '@/shared/lib/toast';

function initials(name: string) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function UtilityProvidersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const canManage = useHasPermission('utility_providers:manage');
  const { data, isLoading } = useUtilityProvidersList({ search, page, pageSize: 20 });
  const createProvider = useCreateUtilityProvider();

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
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-2 text-2xl font-black text-navy">
            <Zap className="h-5 w-5" aria-hidden />
            Utility Providers
          </h1>
          {canManage && (
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden />
              Add Provider
            </Button>
          )}
        </div>
        <Card>
          <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search providers..." />
          <div className="mt-4">
            <DataTable
              columns={columns}
              rows={data?.data ?? []}
              isLoading={isLoading}
              emptyMessage="No providers match your search."
              pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
            />
          </div>
        </Card>
      </main>
      <ProviderFormDialog
        open={open}
        provider={null}
        isSaving={createProvider.isPending}
        onClose={() => setOpen(false)}
        onSubmit={async (input) => {
          await createProvider.mutateAsync(input);
          setOpen(false);
          toast.success('Provider added', `${input.displayName} is now available in the utility catalog.`);
        }}
      />
    </>
  );
}
