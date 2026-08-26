/**
 * Client-side permission helpers for showing/hiding UI. This is a UX
 * convenience only — the real access boundary must be enforced
 * server-side (every mutating endpoint re-checks the admin's current
 * permissions and rejects if the Owner has since revoked/suspended them).
 * Never trust this file alone to protect data; the mock backend below
 * happens to also enforce owner-protection, but a real backend must too.
 */
import type { Permission, TeamMemberRole } from '@/entities/team-member/model/types';
import { getSession } from './session';

export interface CurrentAdmin {
  role: TeamMemberRole;
  permissions: Permission[];
}

export function getCurrentAdmin(): CurrentAdmin | null {
  const session = getSession();
  if (!session) return null;
  return { role: session.role, permissions: session.permissions };
}

export function isOwner(): boolean {
  return getCurrentAdmin()?.role === 'owner';
}

export function hasPermission(permission: Permission): boolean {
  const admin = getCurrentAdmin();
  if (!admin) return false;
  if (admin.role === 'owner') return true;
  return admin.permissions.includes(permission);
}
