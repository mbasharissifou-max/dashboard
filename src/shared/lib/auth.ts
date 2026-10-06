/**
 * Minimal client-side auth helper.
 *
 * When a real auth backend exists, replace the body of `logout()` with a
 * call to that API (e.g. `await authApi.logout()`), then keep the
 * redirect + local cleanup below.
 */
import { clearSession } from './session';
import { authApi } from '@/features/auth/api/auth-api';

export function logout() {
  if (typeof window === 'undefined') return;

  // Fire-and-forget: tells the backend to revoke this session. The token is
  // read synchronously before the local session is cleared right below.
  void authApi.logout();
  clearSession();

  // Clear any persisted client state (sidebar prefs, cached queries, etc.)
  // that shouldn't leak into the next session on a shared machine.
  try {
    window.localStorage.removeItem('houseops-sidebar');
  } catch {
    // localStorage may be unavailable (privacy mode) — safe to ignore.
  }

  // A full navigation (not router.push) is intentional here: it guarantees
  // React Query's in-memory cache, component state, etc. are wiped clean
  // rather than persisting across the auth boundary.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.href = '/login';
}