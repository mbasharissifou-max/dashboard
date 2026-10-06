/**
 * Environment configuration for the API layer.
 *
 * Anything referenced here is shipped to the browser — never put secrets
 * in this file or in NEXT_PUBLIC_* env vars (master prompt §10).
 */

export type AppEnv = 'development' | 'staging' | 'production';

function resolveEnv(): AppEnv {
  const raw = process.env.NEXT_PUBLIC_APP_ENV;
  if (raw === 'staging' || raw === 'production') return raw;
  return 'development';
}

export const apiConfig = {
  env: resolveEnv(),
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? '/api',
  timeoutMs: 15_000,
  /**
   * Controls which adapter the API layer binds to. This is the ONLY
   * place that should ever branch on mock-vs-real — UI/feature code
   * must never check this flag (master prompt §7).
   */
  useMockApi: (process.env.NEXT_PUBLIC_USE_MOCK_API ?? 'true') === 'true',
  /** The login page's demo-account helper only makes sense with mock data. */
  showDemoAccounts: (process.env.NEXT_PUBLIC_USE_MOCK_API ?? 'true') === 'true',
} as const;