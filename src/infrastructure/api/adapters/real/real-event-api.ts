import { http } from '../../http/http-client';
import { listQuery, toPaginated, type BackendPage } from './shared';
import type { CreateEventDto, EventApi, UpdateEventDto } from '@/features/events/api/event-api';
import type { ListQueryParams } from '../../types/pagination';
import type {
  CommunityEvent,
  CommunityEventListItem,
  CommunityEventStatus,
  CommunityEventType,
  EventAttendee,
  EventListFilters,
} from '@/entities/event/model/types';

interface BackendEvent {
  id: string;
  title: string;
  type: CommunityEventType;
  status: CommunityEventStatus;
  startsAt: string;
  endsAt?: string | null;
  location?: string | null;
  description?: string | null;
  maxParticipants?: number | null;
  coverImageUrl?: string | null;
  attendeeCount?: number;
  poster?: { name?: string | null; email?: string | null } | null;
  installation?: { name?: string | null } | null;
  installationId?: string | null;
}

function toItem(e: BackendEvent): CommunityEventListItem {
  return {
    id: e.id,
    title: e.title,
    type: e.type,
    status: e.status,
    startsAt: e.startsAt,
    location: e.location ?? '',
    organizer: e.poster?.name ?? 'HouseOPS Admin',
    installation: e.installation?.name ?? '—',
    attendeeCount: e.attendeeCount ?? 0,
  };
}

function toEvent(e: BackendEvent): CommunityEvent {
  return {
    ...toItem(e),
    endsAt: e.endsAt ?? null,
    description: e.description ?? '',
    organizerEmail: e.poster?.email ?? '',
    maxParticipants: e.maxParticipants ?? null,
    coverImageUrl: e.coverImageUrl ?? null,
    installationId: e.installationId ?? null,
  };
}

export class RealEventApi implements EventApi {
  async list(params: ListQueryParams & EventListFilters = {}) {
    const res = await http.get<BackendPage<BackendEvent>>('/admin/events', {
      query: { ...listQuery(params), status: params.status, type: params.type },
    });
    return toPaginated(res, toItem);
  }

  async getById(id: string) {
    return toEvent(await http.get<BackendEvent>(`/admin/events/${id}`));
  }

  async create(dto: CreateEventDto) {
    const res = await http.post<BackendEvent>('/admin/events', dto);
    return toEvent(res);
  }

  async update(id: string, dto: UpdateEventDto) {
    return toEvent(await http.patch<BackendEvent>(`/admin/events/${id}`, dto));
  }

  async publish(id: string) {
    return toEvent(await http.patch<BackendEvent>(`/admin/events/${id}/publish`, {}));
  }

  async attendees(id: string) {
    return http.get<EventAttendee[]>(`/admin/events/${id}/attendees`);
  }

  async unpublish(id: string) {
    return toEvent(await http.patch<BackendEvent>(`/admin/events/${id}/unpublish`, {}));
  }

  async remove(id: string) {
    await http.delete(`/admin/events/${id}`);
  }
}
