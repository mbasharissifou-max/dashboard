'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Zap } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { FormField } from '@/shared/ui/form-field';
import { StatusBadge } from '@/shared/ui/status-badge';
import { SearchInput } from '@/shared/ui/search-input';
import { DataTable, type Column } from '@/shared/ui/data-table';
import {
  useCreateUtilityProvider,
  useUtilityProvidersList,
} from '@/features/utility-providers/hooks/use-utility-providers';
import type { UtilityProviderListItem, UtilityType } from '@/entities/utility-provider/model/types';
import { hasPermission } from '@/shared/lib/permissions';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import { toast } from '@/shared/lib/toast';

const UTILITY_TYPES: UtilityType[] = ['Electricity', 'Gas', 'Water', 'Internet', 'Trash', 'HOA'];

const EMPTY_FORM = {
  name: '',
  displayName: '',
  type: 'Electricity' as UtilityType,
  coverageArea: '',
  militaryDiscount: '',
  militaryFriendly: false,
  website: '',
  phone: '',
  activationTime: '',
  estimatedCompletion: '',
  setupGuide: '',
};

function initials(name: string) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function UtilityProvidersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [permissionsReady, setPermissionsReady] = useState(false);
  const { data, isLoading } = useUtilityProvidersList({ search, page, pageSize: 20 });
  const createProvider = useCreateUtilityProvider();

  useEffect(() => {
    setPermissionsReady(true);
  }, []);

  const update = (field: keyof typeof EMPTY_FORM, value: string | boolean) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (!form.name.trim() || !form.displayName.trim()) {
      setFormError('Provider name and display name are required.');
      return;
    }

    try {
      await createProvider.mutateAsync({
        ...form,
        name: form.name.trim(),
        displayName: form.displayName.trim(),
        setupGuide: form.setupGuide.split('\n').map((step) => step.trim()).filter(Boolean),
      });
      setForm(EMPTY_FORM);
      setOpen(false);
      toast.success('Provider added', `${form.displayName.trim()} is now available in the utility catalog.`);
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : 'Could not create this provider.');
    }
  }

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
          {permissionsReady && hasPermission('utility_providers:manage') && (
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
      <Dialog open={open} onClose={() => setOpen(false)} title="Add Utility Provider" className="max-w-2xl">
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && <p role="alert" className="rounded-control bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">{formError}</p>}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Provider name" value={form.name} onChange={(e) => update('name', e.target.value)} required placeholder="Legal company name" />
            <FormField label="Display name" value={form.displayName} onChange={(e) => update('displayName', e.target.value)} required placeholder="Name shown to users" />
            <label className="text-[10px] font-black uppercase tracking-wide text-text-muted">
              Utility type
              <select className="mt-1.5 h-11 w-full rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-4 text-sm text-navy" value={form.type} onChange={(e) => update('type', e.target.value)}>
                {UTILITY_TYPES.map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <FormField label="Coverage area" value={form.coverageArea} onChange={(e) => update('coverageArea', e.target.value)} placeholder="City, county, or region" />
            <FormField label="Military discount" value={form.militaryDiscount} onChange={(e) => update('militaryDiscount', e.target.value)} placeholder="e.g. 10% off" />
            <FormField label="Website" value={form.website} onChange={(e) => update('website', e.target.value)} placeholder="https://example.com" />
            <FormField label="Phone" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="Customer service number" />
            <FormField label="Activation time" value={form.activationTime} onChange={(e) => update('activationTime', e.target.value)} placeholder="24–48 hours" />
            <FormField label="Estimated completion" value={form.estimatedCompletion} onChange={(e) => update('estimatedCompletion', e.target.value)} placeholder="1–2 business days" />
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-navy">
            <input type="checkbox" checked={form.militaryFriendly} onChange={(e) => update('militaryFriendly', e.target.checked)} />
            Military friendly
          </label>
          <label className="block text-[10px] font-black uppercase tracking-wide text-text-muted">
            Setup guide
            <textarea className="mt-1.5 min-h-24 w-full rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-4 py-3 text-sm text-navy" value={form.setupGuide} onChange={(e) => update('setupGuide', e.target.value)} placeholder="One setup step per line" />
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={createProvider.isPending}>Create Provider</Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}