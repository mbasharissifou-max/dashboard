'use client';

import { useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { UserPlus, ScrollText, Crown } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { StatusBadge } from '@/shared/ui/status-badge';
import { SearchInput } from '@/shared/ui/search-input';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { Button } from '@/shared/ui/button';
import { useTeamList } from '@/features/team/hooks/use-team';
import { InviteAdminDialog } from '@/features/team/ui/invite-admin-dialog';
import { OwnerOnlyGuard } from '@/features/team/ui/owner-only-guard';
import type { TeamMemberListItem } from '@/entities/team-member/model/types';

function initials(name: string) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function TeamPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [inviteOpen, setInviteOpen] = useState(false);
  const { data, isLoading } = useTeamList({ search, page, pageSize: 20 });

  const columns: Column<TeamMemberListItem>[] = [
    {
      key: 'member',
      header: 'Admin',
      render: (row) => (
        <span className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
            {initials(row.name)}
          </span>
          <span>
            <p className="flex items-center gap-1.5 font-bold text-navy">
              {row.name}
              {row.role === 'owner' && <Crown className="h-3.5 w-3.5 text-gold" aria-label="Owner" />}
            </p>
            <p className="text-xs text-text-muted">{row.email}</p>
          </span>
        </span>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => <span className="text-slate-600">{row.role === 'owner' ? 'Owner' : 'Admin'}</span>,
    },
    {
      key: 'permissions',
      header: 'Permissions',
      render: (row) => (
        <span className="text-slate-600">{row.role === 'owner' ? 'Full access' : `${row.permissionCount} granted`}</span>
      ),
    },
    {
      key: 'lastActive',
      header: 'Last Active',
      render: (row) => (
        <span className="text-slate-600">
          {row.lastActiveAt ? format(new Date(row.lastActiveAt), 'MMM d, yyyy') : '—'}
        </span>
      ),
    },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <Link
          href={`/team/${row.id}`}
          className="inline-flex h-[34px] items-center justify-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy hover:bg-slate-200"
        >
          {row.role === 'owner' ? 'View' : 'Manage'}
        </Link>
      ),
    },
  ];

  return (
    <OwnerOnlyGuard>
      <TopBar title="Team & Access" />
      <main className="flex-1 bg-app-bg p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-black text-navy">Team & Access</h1>
          <div className="flex gap-3">
            <Link href="/team/activity-log">
              <Button variant="secondary">
                <ScrollText className="h-4 w-4" aria-hidden />
                Activity Log
              </Button>
            </Link>
            <Button onClick={() => setInviteOpen(true)}>
              <UserPlus className="h-4 w-4" aria-hidden />
              Invite Admin
            </Button>
          </div>
        </div>

        <Card>
          <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search team members..." />
          <div className="mt-4">
            <DataTable
              columns={columns}
              rows={data?.data ?? []}
              isLoading={isLoading}
              emptyMessage="No team members match your search."
              pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
            />
          </div>
        </Card>
      </main>

      <InviteAdminDialog open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </OwnerOnlyGuard>
  );
}
