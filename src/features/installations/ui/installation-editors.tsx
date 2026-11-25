'use client';

import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { Dialog } from '@/shared/ui/dialog';
import { FormField } from '@/shared/ui/form-field';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import { attempt } from '@/shared/lib/attempt';
import {
  BRANCH_OPTIONS,
  RESOURCE_CATEGORIES,
  type InstallationDetail,
  type InstallationOffice,
  type InstallationResourceDetail,
  type InstallationResourceInput,
  type ResourceCategory,
} from '@/entities/installation/model/types';
import {
  useAddBriefing,
  useRemoveBriefing,
  useRemoveOffice,
  useRemoveResource,
  useSaveResource,
  useUpdateInstallation,
  useUpsertOffice,
} from '../hooks/use-installations';

const INPUT_CLASS =
  'mt-1.5 w-full rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none';
const LABEL_CLASS = 'text-[10px] font-black uppercase tracking-wide text-text-muted';

function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
      {message}
    </p>
  );
}

const errMsg = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

// ---------------------------------------------------------------------------
// Edit installation
// ---------------------------------------------------------------------------

function EditInstallationForm({ detail, onClose }: { detail: InstallationDetail; onClose: () => void }) {
  const update = useUpdateInstallation();
  const [form, setForm] = useState({
    name: detail.name,
    city: detail.city,
    branch: detail.branch,
    address: detail.address,
    gpsCoordinates: detail.gpsCoordinates,
    gateDelayMinutes: detail.gateDelayMinutes === null ? '' : String(detail.gateDelayMinutes),
    hoursFrom: detail.hoursFrom,
    hoursTo: detail.hoursTo,
    emergencyNumber: detail.emergencyNumber,
    website: detail.website,
    notes: detail.notes,
  });
  const [error, setError] = useState<string | null>(null);
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (form.name.trim().length < 2 || form.city.trim().length < 2) {
      setError('Name and city are required.');
      return;
    }
    const delay = form.gateDelayMinutes.trim() === '' ? null : Number(form.gateDelayMinutes);
    if (delay !== null && (!Number.isInteger(delay) || delay < 0 || delay > 120)) {
      setError('Gate delay must be a whole number between 0 and 120.');
      return;
    }
    try {
      await update.mutateAsync({
        id: detail.id,
        patch: { ...form, gateDelayMinutes: delay },
      });
      onClose();
    } catch (err) {
      setError(errMsg(err, 'Could not save this installation.'));
    }
  }

  return (
    <form onSubmit={submit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
      <FormError message={error} />
      <FormField label="Name" value={form.name} onChange={(e) => set('name')(e.target.value)} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="City" value={form.city} onChange={(e) => set('city')(e.target.value)} />
        <div>
          <label htmlFor="inst-branch" className={LABEL_CLASS}>
            Branch
          </label>
          <select id="inst-branch" className={INPUT_CLASS} value={form.branch} onChange={(e) => set('branch')(e.target.value)}>
            {BRANCH_OPTIONS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <FormField label="Address" value={form.address} onChange={(e) => set('address')(e.target.value)} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="GPS coordinates" value={form.gpsCoordinates} onChange={(e) => set('gpsCoordinates')(e.target.value)} />
        <FormField
          label="Gate delay (minutes)"
          type="number"
          min={0}
          max={120}
          value={form.gateDelayMinutes}
          onChange={(e) => set('gateDelayMinutes')(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Gate hours from" placeholder="06:00" value={form.hoursFrom} onChange={(e) => set('hoursFrom')(e.target.value)} />
        <FormField label="Gate hours to" placeholder="22:00" value={form.hoursTo} onChange={(e) => set('hoursTo')(e.target.value)} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Emergency number" value={form.emergencyNumber} onChange={(e) => set('emergencyNumber')(e.target.value)} />
        <FormField label="Website" value={form.website} onChange={(e) => set('website')(e.target.value)} />
      </div>
      <div>
        <label htmlFor="inst-notes" className={LABEL_CLASS}>
          Notes
        </label>
        <textarea id="inst-notes" rows={3} className={INPUT_CLASS} value={form.notes} onChange={(e) => set('notes')(e.target.value)} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="sm" isLoading={update.isPending}>
          Save Changes
        </Button>
      </div>
    </form>
  );
}

export function EditInstallationDialog({
  open,
  detail,
  onClose,
}: {
  open: boolean;
  detail: InstallationDetail | undefined;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} title="Edit Installation" className="max-w-xl">
      {detail ? <EditInstallationForm detail={detail} onClose={onClose} /> : <div className="h-40 animate-pulse rounded-card bg-slate-100" />}
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Offices
// ---------------------------------------------------------------------------

function OfficeForm({
  installationId,
  office,
  onClose,
}: {
  installationId: string;
  office: InstallationOffice | null;
  onClose: () => void;
}) {
  const save = useUpsertOffice();
  const [form, setForm] = useState<InstallationOffice>(office ?? { officeKey: '', phone: '', building: '' });
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.officeKey.trim()) {
      setError('Office name is required (for example housing or family_support).');
      return;
    }
    try {
      await save.mutateAsync({ id: installationId, office: form });
      onClose();
    } catch (err) {
      setError(errMsg(err, 'Could not save this office.'));
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <FormError message={error} />
      <FormField
        label="Office key"
        placeholder="housing"
        value={form.officeKey}
        disabled={Boolean(office)}
        onChange={(e) => setForm((f) => ({ ...f, officeKey: e.target.value }))}
      />
      <FormField label="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
      <FormField label="Building" value={form.building} onChange={(e) => setForm((f) => ({ ...f, building: e.target.value }))} />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="sm" isLoading={save.isPending}>
          Save Office
        </Button>
      </div>
    </form>
  );
}

export function OfficesCard({
  installationId,
  offices,
  canManage,
}: {
  installationId: string;
  offices: InstallationOffice[];
  canManage: boolean;
}) {
  const remove = useRemoveOffice();
  const [editing, setEditing] = useState<InstallationOffice | 'new' | null>(null);
  const [removing, setRemoving] = useState<InstallationOffice | null>(null);

  return (
    <Card>
      <div className="flex items-center justify-between">
        <CardEyebrow>Offices</CardEyebrow>
        {canManage && (
          <button type="button" onClick={() => setEditing('new')} className="flex items-center gap-1 text-xs font-bold text-gold hover:underline">
            <Plus className="h-3.5 w-3.5" aria-hidden /> Add office
          </button>
        )}
      </div>
      {offices.length === 0 ? (
        <p className="mt-3 text-sm text-text-muted">No offices yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-[rgba(30,58,95,0.06)]">
          {offices.map((o) => (
            <li key={o.officeKey} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0 text-sm">
                <p className="font-semibold capitalize text-navy">{o.officeKey.replace(/_/g, ' ')}</p>
                <p className="truncate text-xs text-text-muted">{[o.building, o.phone].filter(Boolean).join(' · ') || 'No details'}</p>
              </span>
              {canManage && (
                <span className="flex shrink-0 gap-2">
                  <button type="button" aria-label={`Edit ${o.officeKey}`} onClick={() => setEditing(o)} className="text-navy hover:text-gold">
                    <Pencil className="h-4 w-4" aria-hidden />
                  </button>
                  <button type="button" aria-label={`Remove ${o.officeKey}`} onClick={() => setRemoving(o)} className="text-danger hover:opacity-70">
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add Office' : 'Edit Office'}>
        {editing !== null && (
          <OfficeForm installationId={installationId} office={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
        )}
      </Dialog>
      <ConfirmDialog
        open={removing !== null}
        title="Remove this office?"
        description="Its phone and building details will be deleted."
        confirmLabel="Remove"
        isLoading={remove.isPending}
        onClose={() => setRemoving(null)}
        onConfirm={async () => {
          if (!removing) return;
          const ok = await attempt(() => remove.mutateAsync({ id: installationId, officeKey: removing.officeKey }), 'Could not remove office');
          if (ok) setRemoving(null);
        }}
      />
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Briefings
// ---------------------------------------------------------------------------

export function BriefingsCard({
  installationId,
  briefings,
  canManage,
}: {
  installationId: string;
  briefings: { id: string; label: string }[];
  canManage: boolean;
}) {
  const add = useAddBriefing();
  const remove = useRemoveBriefing();
  const [label, setLabel] = useState('');
  const [removing, setRemoving] = useState<{ id: string; label: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!label.trim()) return;
    try {
      await add.mutateAsync({ id: installationId, label });
      setLabel('');
    } catch (err) {
      setError(errMsg(err, 'Could not add this briefing.'));
    }
  }

  return (
    <Card>
      <CardEyebrow>Housing Briefings</CardEyebrow>
      {briefings.length === 0 ? (
        <p className="mt-3 text-sm text-text-muted">No briefings yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-[rgba(30,58,95,0.06)]">
          {briefings.map((b) => (
            <li key={b.id} className="flex items-center justify-between gap-3 py-3">
              <span className="text-sm font-semibold text-navy">{b.label}</span>
              {canManage && (
                <button type="button" aria-label={`Remove ${b.label}`} onClick={() => setRemoving(b)} className="text-danger hover:opacity-70">
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {canManage && (
        <form onSubmit={submit} className="mt-3 flex gap-2">
          <input
            aria-label="New briefing"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Add a briefing, e.g. Monday 9am newcomer briefing"
            className="h-10 min-w-0 flex-1 rounded-control border border-[rgba(30,58,95,0.15)] px-3 text-sm text-navy focus:border-navy focus:outline-none"
          />
          <Button type="submit" size="sm" isLoading={add.isPending} disabled={!label.trim()}>
            Add
          </Button>
        </form>
      )}
      {error && <p className="mt-2 text-xs font-semibold text-danger">{error}</p>}
      <ConfirmDialog
        open={removing !== null}
        title="Remove this briefing?"
        description={removing?.label}
        confirmLabel="Remove"
        isLoading={remove.isPending}
        onClose={() => setRemoving(null)}
        onConfirm={async () => {
          if (!removing) return;
          const ok = await attempt(() => remove.mutateAsync({ id: installationId, briefingId: removing.id }), 'Could not remove briefing');
          if (ok) setRemoving(null);
        }}
      />
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Resources
// ---------------------------------------------------------------------------

const EMPTY_RESOURCE: InstallationResourceInput = {
  name: '',
  category: null,
  description: '',
  address: '',
  phone: '',
  website: '',
  hours: '',
  isPublished: true,
};

function ResourceForm({
  installationId,
  resource,
  onClose,
}: {
  installationId: string;
  resource: InstallationResourceDetail | null;
  onClose: () => void;
}) {
  const save = useSaveResource();
  const [form, setForm] = useState<InstallationResourceInput>(resource ?? EMPTY_RESOURCE);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof InstallationResourceInput>(key: K, value: InstallationResourceInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.name.trim()) {
      setError('Resource name is required.');
      return;
    }
    try {
      await save.mutateAsync({ id: installationId, resourceId: resource?.id, input: form });
      onClose();
    } catch (err) {
      setError(errMsg(err, 'Could not save this resource.'));
    }
  }

  return (
    <form onSubmit={submit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
      <FormError message={error} />
      <FormField label="Name" value={form.name} onChange={(e) => set('name', e.target.value)} />
      <div>
        <label htmlFor="res-category" className={LABEL_CLASS}>
          Category
        </label>
        <select
          id="res-category"
          className={INPUT_CLASS}
          value={form.category ?? ''}
          onChange={(e) => set('category', (e.target.value || null) as ResourceCategory | null)}
        >
          <option value="">Uncategorized</option>
          {RESOURCE_CATEGORIES.map((c) => (
            <option key={c} value={c} className="capitalize">
              {c}
            </option>
          ))}
        </select>
      </div>
      <FormField label="Address" value={form.address} onChange={(e) => set('address', e.target.value)} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        <FormField label="Hours" value={form.hours} onChange={(e) => set('hours', e.target.value)} />
      </div>
      <FormField label="Website" value={form.website} onChange={(e) => set('website', e.target.value)} />
      <div>
        <label htmlFor="res-desc" className={LABEL_CLASS}>
          Description
        </label>
        <textarea id="res-desc" rows={3} className={INPUT_CLASS} value={form.description} onChange={(e) => set('description', e.target.value)} />
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold text-navy">
        <input type="checkbox" checked={form.isPublished} onChange={(e) => set('isPublished', e.target.checked)} />
        Published (visible in the app)
      </label>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="sm" isLoading={save.isPending}>
          Save Resource
        </Button>
      </div>
    </form>
  );
}

export function ResourcesCard({
  installationId,
  resources,
  isLoading,
  canManage,
}: {
  installationId: string;
  resources: InstallationResourceDetail[];
  isLoading: boolean;
  canManage: boolean;
}) {
  const remove = useRemoveResource();
  const [editing, setEditing] = useState<InstallationResourceDetail | 'new' | null>(null);
  const [removing, setRemoving] = useState<InstallationResourceDetail | null>(null);

  return (
    <Card>
      <div className="flex items-center justify-between">
        <CardEyebrow>Resources</CardEyebrow>
        {canManage && (
          <button type="button" onClick={() => setEditing('new')} className="flex items-center gap-1 text-xs font-bold text-gold hover:underline">
            <Plus className="h-3.5 w-3.5" aria-hidden /> Add resource
          </button>
        )}
      </div>
      {isLoading ? (
        <div className="mt-3 h-20 animate-pulse rounded-control bg-slate-100" />
      ) : resources.length === 0 ? (
        <p className="mt-3 text-sm text-text-muted">No resources yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-[rgba(30,58,95,0.06)]">
          {resources.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0 text-sm">
                <p className="font-semibold text-navy">
                  {r.name}
                  {!r.isPublished && <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">Hidden</span>}
                </p>
                <p className="truncate text-xs capitalize text-text-muted">{[r.category, r.address].filter(Boolean).join(' · ') || 'No details'}</p>
              </span>
              {canManage && (
                <span className="flex shrink-0 gap-2">
                  <button type="button" aria-label={`Edit ${r.name}`} onClick={() => setEditing(r)} className="text-navy hover:text-gold">
                    <Pencil className="h-4 w-4" aria-hidden />
                  </button>
                  <button type="button" aria-label={`Remove ${r.name}`} onClick={() => setRemoving(r)} className="text-danger hover:opacity-70">
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add Resource' : 'Edit Resource'} className="max-w-xl">
        {editing !== null && (
          <ResourceForm installationId={installationId} resource={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
        )}
      </Dialog>
      <ConfirmDialog
        open={removing !== null}
        title="Remove this resource?"
        description={removing?.name}
        confirmLabel="Remove"
        isLoading={remove.isPending}
        onClose={() => setRemoving(null)}
        onConfirm={async () => {
          if (!removing) return;
          const ok = await attempt(() => remove.mutateAsync(removing.id), 'Could not remove resource');
          if (ok) setRemoving(null);
        }}
      />
    </Card>
  );
}
