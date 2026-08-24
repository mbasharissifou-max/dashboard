/**
 * Pass-through layout for the (auth) route group.
 *
 * Login owns a full split-screen layout of its own; Verify Email and
 * Reset Password each render a centered card on a light background.
 * Because those two shapes are genuinely different, there's no shared
 * chrome to factor up here — each page is responsible for its own
 * full-viewport wrapper.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
