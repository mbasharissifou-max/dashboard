export interface InstallationResourceItem {
  id: string;
  label: string;
}

export interface Installation {
  id: string;
  name: string;
  city: string;
  branch: string;
  resourceCount: number;
  briefingCount: number;
  resources: InstallationResourceItem[];
  housingBriefings: InstallationResourceItem[];
}

export const BRANCH_OPTIONS = [
  { value: 'army', label: 'Army' },
  { value: 'navy', label: 'Navy' },
  { value: 'air_force', label: 'Air Force' },
  { value: 'marine_corps', label: 'Marine Corps' },
  { value: 'coast_guard', label: 'Coast Guard' },
  { value: 'space_force', label: 'Space Force' },
] as const;

export const RESOURCE_CATEGORIES = [
  'schools',
  'hospitals',
  'hotels',
  'childcare',
  'storage',
  'emergency',
  'legal',
  'financial',
] as const;
export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

/** Editable installation fields (backend enum branch value, not the label). */
export interface InstallationDetail {
  id: string;
  name: string;
  city: string;
  branch: string;
  address: string;
  gpsCoordinates: string;
  gateDelayMinutes: number | null;
  hoursFrom: string;
  hoursTo: string;
  emergencyNumber: string;
  website: string;
  notes: string;
  offices: InstallationOffice[];
}

export type InstallationUpdate = Partial<Omit<InstallationDetail, 'id' | 'offices'>>;

export interface InstallationOffice {
  officeKey: string;
  phone: string;
  building: string;
}

export interface InstallationResourceDetail {
  id: string;
  name: string;
  category: ResourceCategory | null;
  description: string;
  address: string;
  phone: string;
  website: string;
  hours: string;
  isPublished: boolean;
}

export type InstallationResourceInput = Omit<InstallationResourceDetail, 'id'>;
