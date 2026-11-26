export type CommunityEventStatus = 'draft' | 'published';
export type EventApprovalStatus = 'pending' | 'approved' | 'rejected';
export type CommunityEventType = 'event' | 'announcement';

export interface CommunityEventListItem {
  id: string;
  title: string;
  type: CommunityEventType;
  status: CommunityEventStatus;
  approvalStatus: EventApprovalStatus;
  rejectionReason: string | null;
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
  installationId: string | null;
}

export interface EventAttendee {
  userId: string;
  name: string;
  email: string | null;
  status: 'confirmed' | 'pending' | 'cancelled';
  registeredAt: string;
}

export interface EventListFilters {
  status?: CommunityEventStatus;
  approvalStatus?: EventApprovalStatus;
  type?: CommunityEventType;
}
