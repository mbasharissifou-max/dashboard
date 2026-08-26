import { mockTeamMembers } from './team-members';
import type { TeamMemberRole } from '@/entities/team-member/model/types';
import type { Permission } from '@/entities/team-member/model/types';

/**
 * One mock login per seeded team member, so the demo can actually show
 * what each role/permission set sees — not just the Owner's view.
 *
 * All mock accounts share the same demo password. `email`/`name`/`role`/
 * `permissions` are pulled live from `mockTeamMembers` (the same store the
 * Team & Access screens read/write) so the two never drift out of sync —
 * e.g. suspending an admin there is reflected here automatically since
 * `login()` re-checks `status` against the live store on every attempt.
 */
export const MOCK_LOGIN_PASSWORD = 'password123';

export interface MockLoginAccount {
  email: string;
  name: string;
  role: TeamMemberRole;
  permissions: Permission[];
}

export function getMockLoginAccounts(): MockLoginAccount[] {
  return mockTeamMembers.map((m) => ({
    email: m.email,
    name: m.name,
    role: m.role,
    permissions: m.permissions,
  }));
}

/** Toggle to true to exercise the "just registered, not yet verified" path on every login. */
export const requiresVerificationByDefault = false;

/** The OTP that always "works" in the mock — shown nowhere in the UI, documented here for testers. */
export const MOCK_OTP_CODE = '123456';
