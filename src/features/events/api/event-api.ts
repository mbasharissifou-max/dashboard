import { RealEventApi } from '@/infrastructure/api/adapters/real/real-event-api';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type {
  CommunityEvent,
  CommunityEventListItem,
  EventAttendee,
  EventListFilters,
} from '@/entities/event/model/types';

export interface EventApi {
  list(params?: ListQueryParams & EventListFilters): Promise<PaginatedResponse<CommunityEventListItem>>;
  getById(id: string): Promise<CommunityEvent>;
  approve(id: string): Promise<CommunityEvent>;
  reject(id: string, reason: string): Promise<CommunityEvent>;
  publish(id: string): Promise<CommunityEvent>;
  attendees(id: string): Promise<EventAttendee[]>;
  unpublish(id: string): Promise<CommunityEvent>;
  remove(id: string): Promise<void>;
}


export const eventApi: EventApi = new RealEventApi();
