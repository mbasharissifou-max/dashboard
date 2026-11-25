'use client';

import { useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { StatusBadge } from '@/shared/ui/status-badge';
import { SearchInput } from '@/shared/ui/search-input';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { useUsersList } from '@/features/users/hooks/use-users';
import type { UserListFilters } from '@/features/users/api/user-api.contract';
import type { AppUserListItem } from '@/entities/user/model/types';

const SELECT_CLASS = 'h-11 rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-3 text-sm text-navy';

function initials(name: string) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function UserManagementPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [role, setRole] = useState<NonNullable<UserListFilters['role']> | ''>('');
  const [status, setStatus] = useState<NonNullable<UserListFilters['status']> | ''>('');
  const { data, isLoading } = useUsersList({
    search,
    page,
    pageSize: 20,
    role: role || undefined,
    status: status || undefined,
  });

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
        </div>

        <Card>
          <div className="flex flex-wrap gap-3">
            <div className="min-w-[220px] flex-1">
              <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search users..." />
            </div>
            <select aria-label="Role" className={SELECT_CLASS} value={role} onChange={(e) => { setRole(e.target.value as typeof role); setPage(1); }}>
              <option value="">All roles</option>
              <option value="military_family">Military</option>
              <option value="landlord">Landlord</option>
              <option value="service_provider">Service Provider</option>
            </select>
            <select aria-label="Status" className={SELECT_CLASS} value={status} onChange={(e) => { setStatus(e.target.value as typeof status); setPage(1); }}>
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
          <div className="mt-4">
            <DataTable
              columns={columns}
              rows={data?.data ?? []}
              isLoading={isLoading}
              emptyMessage="No users match these filters."
              pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
            />
          </div>
        </Card>
      </main>
    </>
  );
}