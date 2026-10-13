export type ClearanceLevel = 'None' | 'Secret' | 'Top Secret';

/** pending = waiting for admin review; draft = not published (or sent back); expired = past its end date. */
export type JobStatus = 'pending' | 'active' | 'draft' | 'expired';

export interface JobListingListItem {
  id: string;
  position: string;
  company: string;
  location: string;
  salaryRange: string;
  employmentType: string;
  clearance: ClearanceLevel;
  postedAt: string;
  status?: JobStatus;
}

export interface JobListing extends JobListingListItem {
  workMode: string;
  industry: string;
  experience: string;
  qualification: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  militaryFriendly: boolean;
  remote: boolean;
  about: string;
  benefits: string[];
  rejectionReason?: string | null;
}

export interface CareerEvent {
  id: string;
  name: string;
  date: string;
  location: string;
  attendees: number;
}