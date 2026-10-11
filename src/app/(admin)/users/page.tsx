'use client';

import { useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { FileText } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { StatusBadge } from '@/shared/ui/status-badge';
import { SearchInput } from '@/shared/ui/search-input';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { useUsersList } from '@/features/users/hooks/use-users';
import type { AppUserListItem } from '@/entities/user/model/types';

function initials(name: string) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function UserManagementPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useUsersList({ search, page, pageSize: 20 });

  const columns: Column<AppUserListItem>[] = [
    {
      key: 'user',
      header: 'User',
      render: (row) => (
        <span className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-navy text-xs font-bold text-white">
            {row.avatarUrl ? <img src={row.avatarUrl} alt="" className="h-full w-full object-cover" /> : initials(row.name)}
          </span>
          <span>
            <p className="font-bold text-navy">{row.name}</p>
            <p className="text-xs text-text-muted">{row.email}</p>
          </span>
        </span>
      ),
    },
    { key: 'role', header: 'Role', render: (row) => <span className="text-slate-600">{row.role}</span> },
    { key: 'phone', header: 'Phone', render: (row) => <span className="text-slate-600">{row.phone}</span> },
    {
      key: 'joined',
      header: 'Joined',
      render: (row) => <span className="text-slate-600">{format(new Date(row.joinedAt), 'MMM d, yyyy')}</span>,
    },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <Link
          href={`/users/${row.id}`}
          className="inline-flex h-[34px] items-center justify-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy hover:bg-slate-200"
        >
          View Details
        </Link>
      ),
    },
  ];

  return (
    <>
      <TopBar title="User Management" />
      <main className="flex-1 bg-app-bg p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-black text-navy">User Management</h1>
          <button
            type="button"
            className="flex items-center gap-2 rounded-control bg-navy px-4 py-2.5 text-sm font-bold text-white hover:bg-navy/90"
          >
            <FileText className="h-4 w-4" aria-hidden />
            Export
          </button>
        </div>

        <Card>
          <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search users..." />
          <div className="mt-4">
            <DataTable
              columns={columns}
              rows={data?.data ?? []}
              isLoading={isLoading}
              emptyMessage="No users match your search."
              pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
            />
          </div>
        </Card>
      </main>
    </>
  );
}