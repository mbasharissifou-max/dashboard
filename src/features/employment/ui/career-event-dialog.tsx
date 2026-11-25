'use client';

import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { FormField } from '@/shared/ui/form-field';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import { useSaveCareerEvent } from '../hooks/use-employment';
import type { CareerEvent } from '@/entities/employment/model/types';

function toLocalInput(iso: string | undefined) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function CareerEventForm({ event, onClose }: { event: CareerEvent | null; onClose: () => void }) {
  const save = useSaveCareerEvent();
  const [name, setName] = useState(event?.name ?? '');
  const [date, setDate] = useState(toLocalInput(event?.date));
  const [location, setLocation] = useState(event?.location ?? '');
  const [attendees, setAttendees] = useState(String(event?.attendees ?? 0));
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const count = Number(attendees);
    if (!Number.isInteger(count) || count < 0) {
      setError('Attendees must be a whole number, 0 or more.');
      return;
    }
    try {
      await save.mutateAsync({
        id: event?.id,
        input: { name: name.trim(), location: location.trim(), eventDate: new Date(date).toISOString(), attendeeCount: count },
      });
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save this career event.');
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && (
        <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
          {error}
        </p>
      )}
      <FormField label="Event name" value={name} onChange={(e) => setName(e.target.value)} required />
      <FormField label="Date and time" type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} required />
      <FormField label="Location" value={location} onChange={(e) => setLocation(e.target.value)} required />
      <FormField label="Attendees" type="number" min={0} value={attendees} onChange={(e) => setAttendees(e.target.value)} />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="sm" isLoading={save.isPending}>
          {event ? 'Save Changes' : 'Create Event'}
        </Button>
      </div>
    </form>
  );
}

export function CareerEventDialog({
  open,
  event,
  onClose,
}: {
  open: boolean;
  event: CareerEvent | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={event ? 'Edit Career Event' : 'New Career Event'}>
      <CareerEventForm event={event} onClose={onClose} />
    </Dialog>
  );
}
