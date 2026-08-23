import type { Verification } from '@/entities/verification/model/types';

function docs(prefix: string) {
  return {
    businessDocuments: [
      { id: `${prefix}-biz-1`, label: 'Business License', fileUrl: '#' },
      { id: `${prefix}-biz-2`, label: 'Tax Certificate', fileUrl: '#' },
      { id: `${prefix}-biz-3`, label: 'Company Registration', fileUrl: '#' },
    ],
    identityDocuments: [
      { id: `${prefix}-id-1`, label: 'Government ID', fileUrl: '#' },
      { id: `${prefix}-id-2`, label: 'Passport', fileUrl: '#' },
      { id: `${prefix}-id-3`, label: 'Driving License', fileUrl: '#' },
    ],
  };
}

export const mockVerifications: Verification[] = [
  {
    id: 'ver_james_rodriguez',
    applicantName: 'James Rodriguez',
    businessName: 'Rodriguez Properties LLC',
    type: 'landlord',
    status: 'pending',
    submittedAt: '2024-05-14T00:00:00.000Z',
    ...docs('jr'),
  },
  {
    id: 'ver_marcus_chen',
    applicantName: 'Marcus Chen',
    businessName: 'Chen Real Estate Group',
    type: 'landlord',
    status: 'approved',
    submittedAt: '2024-04-28T00:00:00.000Z',
    reviewedAt: '2024-04-29T00:00:00.000Z',
    ...docs('mc'),
  },
  {
    id: 'ver_david_park',
    applicantName: 'David Park',
    businessName: 'Park Properties Inc.',
    type: 'landlord',
    status: 'approved',
    submittedAt: '2024-04-05T00:00:00.000Z',
    reviewedAt: '2024-04-06T00:00:00.000Z',
    ...docs('dp'),
  },
];
