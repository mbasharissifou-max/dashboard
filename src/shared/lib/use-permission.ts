'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import type { Permission } from '@/entities/team-member/model/types';

const SESSION_STORAGE_KEY = 'houseops-session';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

function getRawSession(): string | null {
  try {
    return window.localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * The signed-in admin's role and permissions, read without setState-in-effect.
 * On the server (and the first hydration pass) it reports "nobody", so
 * permission-gated UI appears after hydration and never mismatches.
 */
export function useAdminAccess() {
  const raw = useSyncExternalStore(subscribe, getRawSession, () => null);
  return useMemo(() => {
    if (!raw) return { ready: false, isOwner: false, permissions: [] as Permission[] };
    try {
      const s = JSON.parse(raw) as { role?: string; permissions?: Permission[] };
      return { ready: true, isOwner: s.role === 'owner', permissions: s.permissions ?? [] };
    } catch {
      return { ready: false, isOwner: false, permissions: [] as Permission[] };
    }
  }, [raw]);
}

/** True when the admin holds the permission (owners hold every permission). */
export function useHasPermission(permission: Permission): boolean {
  const { isOwner, permissions } = useAdminAccess();
  return isOwner || permissions.includes(permission);
}

/** Stable checker for several permissions at once. */
export function useCan() {
  const { isOwner, permissions, ready } = useAdminAccess();
  const can = useCallback(
    (permission: Permission) => isOwner || permissions.includes(permission),
    [isOwner, permissions],
  );
  return { can, ready };
}
