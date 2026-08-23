export type ClearanceLevel = 'None' | 'Secret' | 'Top Secret';

export interface JobListingListItem {
  id: string;
  position: string;
  company: string;
  location: string;
  salaryRange: string;
  employmentType: string;
  clearance: ClearanceLevel;
  postedAt: string;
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
}

export interface CareerEvent {
  id: string;
  name: string;
  date: string;
  location: string;
  attendees: number;
}
