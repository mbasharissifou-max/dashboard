'use client';

import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import { useAllInstallations } from '@/features/installations/hooks/use-installations';
import type { CommunityEvent, CommunityEventType } from '@/entities/event/model/types';
import type { CreateEventDto } from '../api/event-api';

const FIELD_CLASS = 'mt-1 w-full rounded-control border border-border-subtle p-2 text-sm';
const LABEL_CLASS = 'block text-xs font-bold uppercase text-navy';

/** ISO string -> value for <input type="datetime-local"> in the admin's local time. */
function toLocalInput(iso: string | null | undefined) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function EventForm({
  event,
  onSubmit,
  onClose,
  isSaving,
}: {
  event: CommunityEvent | null;
  onSubmit: (dto: CreateEventDto) => Promise<void>;
  onClose: () => void;
  isSaving: boolean;
}) {
  const installations = useAllInstallations();
  const [title, setTitle] = useState(event?.title ?? '');
  const [type, setType] = useState<CommunityEventType>(event?.type ?? 'event');
  const [startsAt, setStartsAt] = useState(toLocalInput(event?.startsAt));
  const [endsAt, setEndsAt] = useState(toLocalInput(event?.endsAt));
  const [location, setLocation] = useState(event?.location ?? '');
  const [description, setDescription] = useState(event?.description ?? '');
  const [capacity, setCapacity] = useState(event?.maxParticipants ? String(event.maxParticipants) : '');
  const [installationId, setInstallationId] = useState(event?.installationId ?? '');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (endsAt && new Date(endsAt) <= new Date(startsAt)) {
      setError('The end time must be after the start time.');
      return;
    }
    const max = capacity.trim() === '' ? null : Number(capacity);
    if (max !== null && (!Number.isInteger(max) || max < 1)) {
      setError('Capacity must be a whole number of at least 1, or empty for no limit.');
      return;
    }
    try {
      await onSubmit({
        title: title.trim(),
        type,
        startsAt: new Date(startsAt).toISOString(),
        // Editing: an emptied end time is sent as null so the backend clears it.
        endsAt: endsAt ? new Date(endsAt).toISOString() : event ? (null as unknown as undefined) : undefined,
        location: location.trim(),
        description: description.trim(),
        maxParticipants: max as number | undefined,
        installationId: installationId || null,
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save this event.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
      {error && (
        <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="ev-title" className={LABEL_CLASS}>
          Event Title
        </label>
        <input id="ev-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} className={FIELD_CLASS} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="ev-type" className={LABEL_CLASS}>
            Event Type
          </label>
          <select id="ev-type" value={type} onChange={(e) => setType(e.target.value as CommunityEventType)} className={FIELD_CLASS}>
            <option value="event">Community Event</option>
            <option value="announcement">Announcement Gathering</option>
          </select>
        </div>
        <div>
          <label htmlFor="ev-cap" className={LABEL_CLASS}>
            Capacity (blank = no limit)
          </label>
          <input id="ev-cap" type="number" min={1} value={capacity} onChange={(e) => setCapacity(e.target.value)} className={FIELD_CLASS} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-start" className={LABEL_CLASS}>
            Starts
          </label>
          <input id="ev-start" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className={FIELD_CLASS} required />
        </div>
        <div>
          <label htmlFor="ev-end" className={LABEL_CLASS}>
            Ends (optional)
          </label>
          <input id="ev-end" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className={FIELD_CLASS} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-loc" className={LABEL_CLASS}>
            Location
          </label>
          <input id="ev-loc" type="text" value={location} onChange={(e) => setLocation(e.target.value)} className={FIELD_CLASS} required />
        </div>
        <div>
          <label htmlFor="ev-inst" className={LABEL_CLASS}>
            Installation
          </label>
          <select id="ev-inst" value={installationId} onChange={(e) => setInstallationId(e.target.value)} className={FIELD_CLASS}>
            <option value="">No installation</option>
            {(installations.data ?? []).map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="ev-desc" className={LABEL_CLASS}>
          Description &amp; Agenda
        </label>
        <textarea id="ev-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className={FIELD_CLASS} required />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {event ? 'Save Changes' : 'Publish Event'}
        </Button>
      </div>
    </form>
  );
}

export function EventFormDialog({
  open,
  event,
  isSaving,
  onSubmit,
  onClose,
}: {
  open: boolean;
  /** Pass the event to edit it; null to create a new one. */
  event: CommunityEvent | null;
  isSaving: boolean;
  onSubmit: (dto: CreateEventDto) => Promise<void>;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={event ? 'Edit Event' : 'Create Community Event'} className="max-w-xl">
      <EventForm event={event} onSubmit={onSubmit} onClose={onClose} isSaving={isSaving} />
    </Dialog>
  );
}
