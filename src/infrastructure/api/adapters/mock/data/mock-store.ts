import { mockVerifications } from './verifications';
import { mockTeamMembers } from './team-members';
import type { Verification } from '@/entities/verification/model/types';
import type { TeamMember } from '@/entities/team-member/model/types';

/**
 * Module-level mutable store simulating a database for the mock adapter.
 * Deliberately NOT exported raw — go through the adapters so call sites
 * stay identical to how they'd look against a real API.
 */
class MockStore {
  verifications: Verification[] = mockVerifications.map((v) => ({ ...v }));
  teamMembers: TeamMember[] = mockTeamMembers.map((m) => ({ ...m }));
}

export const mockStore = new MockStore();
