export type UtilityType = 'Electricity' | 'Gas' | 'Water' | 'Internet' | 'Trash' | 'HOA';
export type ProviderStatus = 'active' | 'disabled';

export interface SetupStep {
  step: number;
  label: string;
}

export interface UtilityProvider {
  id: string;
  name: string;
  /** Legal/company name (the list shows displayName in `name`). */
  legalName: string;
  displayName: string;
  type: UtilityType;
  coverage: string;
  militaryDiscount: string;
  status: ProviderStatus;
  rating: number;
  reviewCount: number;
  verified: boolean;
  militaryFriendly: boolean;
  website: string;
  phone: string;
  coverageArea: string;
  activationTime: string;
  setupGuide: SetupStep[];
  estimatedCompletion: string;
}

export interface UtilityProviderListItem {
  id: string;
  name: string;
  type: UtilityType;
  coverage: string;
  militaryDiscount: string;
  status: ProviderStatus;
}