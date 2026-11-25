'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { Dialog } from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/button';
import { SearchInput } from '@/shared/ui/search-input';
import { useHasPermission } from '@/shared/lib/use-permission';
import { FormField } from '@/shared/ui/form-field';
import { useInstallations, useCreateInstallation } from '@/features/installations/hooks/use-installations';
import { addInstallationFormSchema, type AddInstallationFormValues } from '@/features/installations/model/schema';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import type { Installation } from '@/entities/installation/model/types';

function AddInstallationDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createInstallation = useCreateInstallation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddInstallationFormValues>({
    resolver: zodResolver(addInstallationFormSchema),
    defaultValues: { name: '', city: '', branch: '' },
  });

  function handleClose() {
    reset();
    setFormError(null);
    onClose();
  }

  async function onSubmit(values: AddInstallationFormValues) {
    setFormError(null);
    try {
      await createInstallation.mutateAsync(values);
      handleClose();
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : 'Could not add this installation.');
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} title="Add Installation">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {formError && (
          <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
            {formError}
          </p>
        )}
        <FormField label="Installation Name" placeholder="Camp Pendleton" error={errors.name?.message} {...register('name')} />
        <FormField label="City" placeholder="Oceanside, CA" error={errors.city?.message} {...register('city')} />
        <FormField label="Branch" placeholder="Marine Corps" error={errors.branch?.message} {...register('branch')} />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={createInstallation.isPending}>
            Add Installation
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default function InstallationsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useInstallations({ search, page, pageSize: 20 });
  const [dialogOpen, setDialogOpen] = useState(false);
  const canManage = useHasPermission('installations:manage');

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
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-black text-navy">Installation Management</h1>
          {canManage && (
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="flex items-center gap-2 rounded-control bg-navy px-4 py-2.5 text-sm font-bold text-white hover:bg-navy/90"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Add Installation
          </button>
          )}
        </div>
        <Card>
          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search by name or city..."
          />
          <div className="mt-4">
            <DataTable
              columns={columns}
              rows={data?.data ?? []}
              isLoading={isLoading}
              emptyMessage="No installations match your search."
              pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
            />
          </div>
        </Card>
      </main>

      <AddInstallationDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </>
  );
}