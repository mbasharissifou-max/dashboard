export type PropertyStatus = 'pending' | 'approved' | 'rejected';
export type PropertyType = 'Apartment' | 'House' | 'Condo' | 'Townhome' | 'Studio';

export interface PropertyDocument {
  id: string;
  label: string;
  sizeLabel: string;
  fileUrl?: string;
  fileName: string;
  format: string;
}

export interface PropertyReport {
  id: string;
  code: string;
  title: string;
  reporter: string;
  date: string;
}

export interface PropertyActivityStep {
  id: string;
  label: string;
  time: string;
  done: boolean;
}

export interface Property {
  id: string;
  code: string;
  title: string;
  type: PropertyType;
  status: PropertyStatus;
  monthlyRent: number;
  moveInDate: string;
  beds: number;
  baths: number;
  sqft: number;
  parking: string;
  laundry: string;
  amenities: string[];
  images?: string[];
  address: string;
  cityState: string;
  distanceFromCenter: string;
  leaseTerm: string;
  leaseMonths: number | null;
  availableFrom: string;
  deposit: number;
  militaryDiscountPct: number;
  listingStatus: string;
  nearestInstallation: string;
  petFriendly: boolean;
  furnished: boolean;
  utilityProviders: { label: string; name: string }[];
  description: string;
  landlord: {
    name: string;
    company: string;
    verified: boolean;
    email: string;
    phone: string;
    registeredAt: string;
  };
  views: number;
  saved: number;
  inquiries: number;
  createdAt: string;
  updatedAt: string;
  baseRent: number;
  gasEstimate: number;
  hoa: number;
  documents: PropertyDocument[];
  reports: PropertyReport[];
  activityTimeline: PropertyActivityStep[];
}

export interface PropertyListItem {
  id: string;
  title: string;
  cityState: string;
  status: PropertyStatus;
  monthlyRent: number;
  landlordName: string;
}