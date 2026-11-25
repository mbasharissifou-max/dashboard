export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type VerificationType = 'landlord' | 'service_provider';

export interface VerificationDocument {
  id: string;
  label: string;
  fileUrl: string;
}

export interface Verification {
  id: string;
  applicantName: string;
  businessName: string;
  type: VerificationType;
  status: VerificationStatus;
  submittedAt: string; // ISO date
  reviewedAt?: string;
  rejectionReason?: string;
  businessDocuments: VerificationDocument[];
  identityDocuments: VerificationDocument[];
}

export interface VerificationListItem {
  id: string;
  applicantName: string;
  businessName: string;
  type: VerificationType;
  status: VerificationStatus;
  submittedAt: string;
}