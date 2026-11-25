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
  /** Raw values the edit form needs (enum values, not display labels). */
  form: JobFormValues;
}

export interface JobFormValues {
  position: string;
  company: string;
  location: string;
  workMode: 'remote' | 'hybrid' | 'onsite';
  employmentType: 'full_time' | 'part_time' | 'contract';
  salaryMin: number | null;
  salaryMax: number | null;
  clearance: 'none' | 'secret' | 'top_secret';
  industry: string;
  experience: string;
  qualification: string;
  about: string;
  isMilitaryFriendly: boolean;
  benefits: string[];
  applyLink: string;
  /** yyyy-mm-dd or empty */
  applicationDeadline: string;
  expiresAt: string;
}

export type ApplicationStatus = 'applied' | 'reviewed' | 'shortlisted' | 'rejected';

export interface JobApplicant {
  id: string;
  status: ApplicationStatus | string;
  note: string | null;
  appliedAt: string;
  applicant: { id: string; name: string; email: string; phone: string | null };
}

export interface CareerEvent {
  id: string;
  name: string;
  date: string;
  location: string;
  attendees: number;
}