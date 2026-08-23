/**
 * Minimal client-side auth helper.
 *
 * There is no auth API/session infrastructure in this project yet — this
 * stub clears any locally-persisted app state and redirects to /login so
 * the "Log out" action in the UI is actually wired up to something.
 *
 * When a real auth backend exists, replace the body of `logout()` with a
 * call to that API (e.g. `await authApi.logout()`), then keep the
 * redirect + local cleanup below.
 */
export function logout() {
  if (typeof window === 'undefined') return;

  // Clear any persisted client state (sidebar prefs, cached queries, etc.)
  // that shouldn't leak into the next session on a shared machine.
  try {
    window.localStorage.removeItem('houseops-sidebar');
  } catch {
    // localStorage may be unavailable (privacy mode) — safe to ignore.
  }

  window.location.href = '/login';
}