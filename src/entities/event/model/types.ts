export type CommunityEventStatus = 'draft' | 'published';
export type CommunityEventType = 'event' | 'announcement';

export interface CommunityEventListItem {
  id: string;
  title: string;
  type: CommunityEventType;
  status: CommunityEventStatus;
  startsAt: string;
  location: string;
  organizer: string;
  installation: string;
  attendeeCount: number;
}

export interface CommunityEvent extends CommunityEventListItem {
  endsAt: string | null;
  description: string;
  organizerEmail: string;
  maxParticipants: number | null;
  coverImageUrl: string | null;
}

export interface EventListFilters {
  status?: CommunityEventStatus;
  type?: CommunityEventType;
}
