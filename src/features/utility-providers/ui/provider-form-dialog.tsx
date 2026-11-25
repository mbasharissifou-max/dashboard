'use client';

import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { FormField } from '@/shared/ui/form-field';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import type { UtilityProvider, UtilityType } from '@/entities/utility-provider/model/types';
import type { CreateUtilityProviderInput } from '../api/utility-provider-api';

const UTILITY_TYPES: UtilityType[] = ['Electricity', 'Gas', 'Water', 'Internet', 'Trash', 'HOA'];

function ProviderForm({
  provider,
  isSaving,
  onSubmit,
  onClose,
}: {
  provider: UtilityProvider | null;
  isSaving: boolean;
  onSubmit: (input: CreateUtilityProviderInput) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: provider?.legalName ?? '',
    displayName: provider?.displayName ?? '',
    type: (provider?.type ?? 'Electricity') as UtilityType,
    coverageArea: provider?.coverageArea ?? '',
    militaryDiscount: provider?.militaryDiscount && provider.militaryDiscount !== 'None' ? provider.militaryDiscount : '',
    militaryFriendly: provider?.militaryFriendly ?? false,
    website: provider?.website ?? '',
    phone: provider?.phone ?? '',
    activationTime: provider?.activationTime ?? '',
    estimatedCompletion: provider?.estimatedCompletion ?? '',
    setupGuide: (provider?.setupGuide ?? []).map((s) => s.label).join('\n'),
  });
  const [error, setError] = useState<string | null>(null);
  const update = (field: keyof typeof form, value: string | boolean) => setForm((cur) => ({ ...cur, [field]: value }));

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!form.name.trim() || !form.displayName.trim()) {
      setError('Provider name and display name are required.');
      return;
    }
    try {
      await onSubmit({
        ...form,
        name: form.name.trim(),
        displayName: form.displayName.trim(),
        setupGuide: form.setupGuide
          .split('\n')
          .map((step) => step.trim())
          .filter(Boolean),
      });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save this provider.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
      {error && (
        <p role="alert" className="rounded-control bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
          {error}
        </p>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Provider name" value={form.name} onChange={(e) => update('name', e.target.value)} required placeholder="Legal company name" />
        <FormField label="Display name" value={form.displayName} onChange={(e) => update('displayName', e.target.value)} required placeholder="Name shown to users" />
        <label className="text-[10px] font-black uppercase tracking-wide text-text-muted">
          Utility type
          <select
            className="mt-1.5 h-11 w-full rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-4 text-sm text-navy"
            value={form.type}
            onChange={(e) => update('type', e.target.value)}
          >
            {UTILITY_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>
        <FormField label="Coverage area" value={form.coverageArea} onChange={(e) => update('coverageArea', e.target.value)} placeholder="City, county, or region" />
        <FormField label="Military discount" value={form.militaryDiscount} onChange={(e) => update('militaryDiscount', e.target.value)} placeholder="e.g. 10% off" />
        <FormField label="Website" value={form.website} onChange={(e) => update('website', e.target.value)} placeholder="https://example.com" />
        <FormField label="Phone" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="Customer service number" />
        <FormField label="Activation time" value={form.activationTime} onChange={(e) => update('activationTime', e.target.value)} placeholder="24-48 hours" />
        <FormField label="Estimated completion" value={form.estimatedCompletion} onChange={(e) => update('estimatedCompletion', e.target.value)} placeholder="1-2 business days" />
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold text-navy">
        <input type="checkbox" checked={form.militaryFriendly} onChange={(e) => update('militaryFriendly', e.target.checked)} />
        Military friendly
      </label>
      <label className="block text-[10px] font-black uppercase tracking-wide text-text-muted">
        Setup guide
        <textarea
          className="mt-1.5 min-h-24 w-full rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-4 py-3 text-sm text-navy"
          value={form.setupGuide}
          onChange={(e) => update('setupGuide', e.target.value)}
          placeholder="One setup step per line"
        />
      </label>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {provider ? 'Save Changes' : 'Create Provider'}
        </Button>
      </div>
    </form>
  );
}

export function ProviderFormDialog({
  open,
  provider,
  isSaving,
  onSubmit,
  onClose,
}: {
  open: boolean;
  provider: UtilityProvider | null;
  isSaving: boolean;
  onSubmit: (input: CreateUtilityProviderInput) => Promise<void>;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={provider ? 'Edit Utility Provider' : 'Add Utility Provider'} className="max-w-2xl">
      <ProviderForm provider={provider} isSaving={isSaving} onSubmit={onSubmit} onClose={onClose} />
    </Dialog>
  );
}
