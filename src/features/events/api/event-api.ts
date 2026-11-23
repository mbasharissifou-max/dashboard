import { RealEventApi } from '@/infrastructure/api/adapters/real/real-event-api';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type {
  CommunityEvent,
  CommunityEventListItem,
  CommunityEventType,
  EventListFilters,
} from '@/entities/event/model/types';

export interface CreateEventDto {
  title: string;
  type?: CommunityEventType;
  startsAt: string;
  endsAt?: string;
  location?: string;
  description?: string;
  maxParticipants?: number;
  coverImageUrl?: string;
}

export interface EventApi {
  list(params?: ListQueryParams & EventListFilters): Promise<PaginatedResponse<CommunityEventListItem>>;
  getById(id: string): Promise<CommunityEvent>;
  create(dto: CreateEventDto): Promise<CommunityEvent>;
  unpublish(id: string): Promise<CommunityEvent>;
  remove(id: string): Promise<void>;
}


export const eventApi: EventApi = new RealEventApi();
