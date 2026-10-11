/**
 * Client-side session storage.
 *
 * There is no real auth backend yet, so the "session" is a token issued by
 * the mock auth adapter and persisted in localStorage. Middleware reads it
 * from a mirrored cookie (see `setSession`) to gate routes on the server.
 *
 * When a real backend exists: swap this for an httpOnly, Secure cookie set
 * by the server on login, and delete the localStorage mirror entirely —
 * `proxy.ts` already reads from the cookie, so that call site doesn't
 * change.
 */
import type { Permission, TeamMemberRole } from '@/entities/team-member/model/types';

const SESSION_COOKIE = 'houseops-session'; // kept in sync with src/proxy.ts — see note there
const SESSION_STORAGE_KEY = 'houseops-session';

export interface Session {
  token: string;
  /** Real backend only — used to renew the access token silently. */
  refreshToken?: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: TeamMemberRole;
  permissions: Permission[];
}

export function getSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function setSession(session: Session) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  // Mirrored into a cookie (not httpOnly — this is a mock) purely so
  // middleware can check auth state on the server without a network call.
  document.cookie = `${SESSION_COOKIE}=${session.token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0`;
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;