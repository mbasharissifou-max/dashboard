'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Plus } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { DetailField } from '@/shared/ui/detail-field';
import { SearchInput } from '@/shared/ui/search-input';
import { StatusBadge } from '@/shared/ui/status-badge';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { useDeleteEvent, useEvent, useEventsList, useUnpublishEvent, useCreateEvent } from '@/features/events/hooks/use-events';
import type { CommunityEventListItem, CommunityEventStatus, CommunityEventType } from '@/entities/event/model/types';
import { hasPermission } from '@/shared/lib/permissions';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import { toast } from '@/shared/lib/toast';

const SELECT_CLASS = 'h-10 rounded-control border border-[rgba(30,58,95,0.15)] bg-white px-3 text-sm text-navy';
const fmt = (iso: string) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

export default function EventsPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CommunityEventStatus | ''>('');
  const [type, setType] = useState<CommunityEventType | ''>('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [canManage, setCanManage] = useState(false);

  const { data, isLoading, error } = useEventsList({
    search,
    page,
    pageSize: 20,
    status: status || undefined,
    type: type || undefined,
  });
  const detail = useEvent(openId);
  const unpublish = useUnpublishEvent();
  const remove = useDeleteEvent();
  const createEventMut = useCreateEvent();

  // Create event dialog state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventType, setEventType] = useState<CommunityEventType>('event');
  const [eventStartsAt, setEventStartsAt] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventMaxParticipants, setEventMaxParticipants] = useState<number>(100);

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createEventMut.mutateAsync({
        title: eventTitle,
        type: eventType,
        startsAt: new Date(eventStartsAt).toISOString(),
        location: eventLocation,
        description: eventDescription,
        maxParticipants: Number(eventMaxParticipants),
      });
      toast.success('Event published successfully');
      setIsCreateOpen(false);
      setEventTitle('');
      setEventLocation('');
      setEventDescription('');
    } catch (err: any) {
      toast.error('Failed to create event', err?.message);
    }
  }

  useEffect(() => {
    setCanManage(hasPermission('installations:manage'));
  }, []);

  function close() {
    setOpenId(null);
    setConfirmDelete(false);
  }

  async function handleUnpublish(id: string) {
    try {
      await unpublish.mutateAsync(id);
      toast.success('Event unpublished', 'It is no longer visible to military families.');
      close();
    } catch (e) {
      toast.error('Could not unpublish', e instanceof ApiError ? e.message : undefined);
    }
  }

  async function handleDelete(id: string) {
    try {
      await remove.mutateAsync(id);
      toast.success('Event deleted');
      close();
    } catch (e) {
      toast.error('Could not delete', e instanceof ApiError ? e.message : undefined);
    }
  }

  const columns: Column<CommunityEventListItem>[] = [
    { key: 'title', header: 'Title', render: (r) => <span className="font-bold text-navy">{r.title}</span> },
    { key: 'type', header: 'Type', render: (r) => <span className="capitalize text-slate-600">{r.type}</span> },
    { key: 'organizer', header: 'Organizer', render: (r) => <span className="text-slate-600">{r.organizer}</span> },
    { key: 'base', header: 'Installation', render: (r) => <span className="text-slate-600">{r.installation}</span> },
    { key: 'date', header: 'Date', render: (r) => <span className="text-slate-600">{fmt(r.startsAt)}</span> },
    { key: 'going', header: 'Going', render: (r) => <span className="text-slate-600">{r.attendeeCount}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} tone={r.status === 'published' ? 'success' : 'neutral'} label={r.status} />,
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <button
          type="button"
          onClick={() => setOpenId(r.id)}
          className="inline-flex h-[34px] items-center justify-center rounded-control bg-slate-100 px-3 text-xs font-bold text-navy hover:bg-slate-200"
        >
          View Details
        </button>
      ),
    },
  ];

  const ev = detail.data;

  return (
    <>
      <TopBar title="Events" />
      <main className="flex-1 bg-app-bg p-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-2xl font-black text-navy">
            <CalendarDays className="h-5 w-5" aria-hidden />
            Community Events &amp; Gatherings
          </h1>
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="bg-gold font-bold text-navy hover:bg-gold/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Create Event
          </Button>
        </div>
        <Card>
          <div className="flex flex-wrap gap-3">
            <div className="min-w-[220px] flex-1">
              <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search events..." />
            </div>
            <select aria-label="Status" className={SELECT_CLASS} value={status} onChange={(e) => { setStatus(e.target.value as CommunityEventStatus | ''); setPage(1); }}>
              <option value="">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <select aria-label="Type" className={SELECT_CLASS} value={type} onChange={(e) => { setType(e.target.value as CommunityEventType | ''); setPage(1); }}>
              <option value="">Events &amp; announcements</option>
              <option value="event">Events</option>
              <option value="announcement">Announcements</option>
            </select>
          </div>
          {error && (
            <p role="alert" className="mt-4 rounded-control bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
              Could not load events.
            </p>
          )}
          <div className="mt-4">
            <DataTable
              columns={columns}
              rows={data?.data ?? []}
              isLoading={isLoading}
              emptyMessage="No events match these filters."
              pagination={data ? { page, totalPages: data.totalPages, total: data.total, onPageChange: setPage } : undefined}
            />
          </div>
        </Card>
      </main>

      <Dialog open={Boolean(openId)} onClose={close} title="Event Details" className="max-w-2xl">
        {detail.isLoading || !ev ? (
          <div className="h-40 animate-pulse rounded-card bg-slate-100" />
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-black text-navy">{ev.title}</h2>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{ev.description || 'No description.'}</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <DetailField label="Starts" value={fmt(ev.startsAt)} />
              <DetailField label="Ends" value={ev.endsAt ? fmt(ev.endsAt) : '—'} />
              <DetailField label="Location" value={ev.location || '—'} />
              <DetailField label="Installation" value={ev.installation} />
              <DetailField label="Organizer" value={ev.organizer} />
              <DetailField label="Organizer email" value={ev.organizerEmail || '—'} />
              <DetailField label="Going" value={ev.maxParticipants ? `${ev.attendeeCount} / ${ev.maxParticipants}` : ev.attendeeCount} />
              <DetailField label="Status" value={<span className="capitalize">{ev.status}</span>} />
            </div>
            {canManage && (
              <div className="flex flex-wrap justify-end gap-2">
                {confirmDelete ? (
                  <>
                    <span className="mr-auto self-center text-sm font-semibold text-danger">Delete this permanently?</span>
                    <Button variant="secondary" onClick={() => setConfirmDelete(false)}>Cancel</Button>
                    <Button variant="danger" isLoading={remove.isPending} onClick={() => handleDelete(ev.id)}>Delete</Button>
                  </>
                ) : (
                  <>
                    {ev.status === 'published' && (
                      <Button variant="secondary" isLoading={unpublish.isPending} onClick={() => handleUnpublish(ev.id)}>
                        Unpublish
                      </Button>
                    )}
                    <Button variant="danger" onClick={() => setConfirmDelete(true)}>Delete</Button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </Dialog>

      {/* Modal: Create Event */}
      <Dialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Community Event"
      >
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-navy">
              Event Title
            </label>
            <input
              type="text"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              placeholder="e.g. Military Family Career & Relocation Fair"
              className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-navy">
                Event Type
              </label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as any)}
                className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
              >
                <option value="event">Community Event</option>
                <option value="announcement">Announcement Gathering</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-navy">
                Capacity
              </label>
              <input
                type="number"
                min="1"
                value={eventMaxParticipants}
                onChange={(e) => setEventMaxParticipants(parseInt(e.target.value))}
                className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-navy">
                Starts Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={eventStartsAt}
                onChange={(e) => setEventStartsAt(e.target.value)}
                className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-navy">
                Location
              </label>
              <input
                type="text"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                placeholder="e.g. Base Community Center, Bldg 42"
                className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-navy">
              Description &amp; Agenda
            </label>
            <textarea
              value={eventDescription}
              onChange={(e) => setEventDescription(e.target.value)}
              rows={3}
              placeholder="Provide event details, schedule, requirements..."
              className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
              required
            />
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createEventMut.isPending}
              className="bg-gold font-bold text-navy hover:bg-gold/90"
            >
              {createEventMut.isPending ? 'Publishing...' : 'Publish Event'}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
