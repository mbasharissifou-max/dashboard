'use client';

/**
 * Wraps Owner-only pages (/team, /team/[id], /team/activity-log). Non-owner
 * admins are redirected to the dashboard.
 *
 * This is a UX guard, not a security boundary — hiding/redirecting here
 * stops nobody who calls the mock API functions directly. The real
 * boundary has to be server-side once a backend exists (each /team
 * endpoint re-checking the caller's role on every request).
 *
 * Mount-gated the same way the sidebar's owner check is: `isOwner()` reads
 * localStorage, which doesn't exist during SSR, so checking it during the
 * initial render would cause a hydration mismatch. Rendering `children`
 * on the very first paint (before the check runs) and only redirecting
 * after mount avoids that — non-owners see a one-frame flash before being
 * routed away, which is an acceptable tradeoff for a mock-only guard.
 */
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isOwner } from '@/shared/lib/permissions';

export function OwnerOnlyGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<'checking' | 'allowed' | 'denied'>('checking');

  useEffect(() => {
    if (isOwner()) {
      setStatus('allowed');
    } else {
      setStatus('denied');
      router.replace('/');
    }
  }, [router]);

  if (status === 'denied') return null;
  return <>{children}</>;
}
