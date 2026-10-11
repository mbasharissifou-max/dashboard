/**
 * Single HTTP client for the real backend adapters.
 *
 * - Adds the admin access token to every request.
 * - Unwraps the backend's `{ success, data, ... }` envelope.
 * - Turns every failure into the dashboard's own `ApiError`.
 * - On a 401 it silently refreshes the token once and retries; if that
 *   fails the session is cleared and the user is sent to /login.
 */
import { apiConfig } from '../config/api-config';
import { ApiError, type ApiErrorCode, type ApiFieldError } from '../errors/api-error';
import { clearSession, getSession, setSession } from '@/shared/lib/session';

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
type QueryValue = string | number | boolean | undefined | null;

export interface RequestOptions {
  query?: Record<string, QueryValue>;
  body?: unknown;
  /** Set false for public endpoints (login, forgot password, refresh). */
  auth?: boolean;
}

interface ErrorBody {
  code?: string;
  message?: string | string[];
  fieldErrors?: ApiFieldError[] | null;
}

const KNOWN_CODES: ApiErrorCode[] = [
  'NETWORK_ERROR',
  'TIMEOUT',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'VALIDATION_ERROR',
  'SERVER_ERROR',
  'UNKNOWN',
];

function codeFromStatus(status: number): ApiErrorCode {
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 400 || status === 422) return 'VALIDATION_ERROR';
  if (status >= 500) return 'SERVER_ERROR';
  return 'UNKNOWN';
}

function toApiError(status: number, body: unknown): ApiError {
  const parsed = (body && typeof body === 'object' ? body : {}) as ErrorBody;
  const code =
    parsed.code && (KNOWN_CODES as string[]).includes(parsed.code)
      ? (parsed.code as ApiErrorCode)
      : codeFromStatus(status);
  const message = Array.isArray(parsed.message)
    ? parsed.message.join(', ')
    : parsed.message || 'Something went wrong. Please try again.';
  return new ApiError({
    code,
    status,
    message,
    fieldErrors: parsed.fieldErrors ?? undefined,
  });
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const base = apiConfig.baseUrl.replace(/\/+$/, '');
  const url = `${base}${path.startsWith('/') ? path : `/${path}`}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function send(method: Method, path: string, options: RequestOptions): Promise<unknown> {
    const isMultipart = typeof FormData !== 'undefined' && options.body instanceof FormData;
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (options.body !== undefined && !isMultipart) headers['Content-Type'] = 'application/json';
  if (options.auth !== false) {
    const token = getSession()?.token;
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), apiConfig.timeoutMs);

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method,
      headers,
        body: options.body !== undefined
          ? isMultipart
            ? (options.body as FormData)
            : JSON.stringify(options.body)
          : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError({ code: 'TIMEOUT', status: 0, message: 'The request took too long. Please try again.' });
    }
    throw new ApiError({
      code: 'NETWORK_ERROR',
      status: 0,
      message: "Can't reach the server. Check your connection and try again.",
    });
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 204) return undefined;

  const text = await response.text();
  let json: unknown = undefined;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = undefined;
    }
  }

  if (!response.ok) throw toApiError(response.status, json);

  if (json && typeof json === 'object' && 'success' in json && 'data' in json) {
    return (json as { data: unknown }).data;
  }
  return json;
}

let refreshInFlight: Promise<boolean> | null = null;

/** One refresh at a time; every request that hits 401 waits for the same one. */
function refreshAccessToken(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const session = getSession();
      if (!session?.refreshToken) return false;
      try {
        const tokens = (await send('POST', '/admin/auth/refresh', {
          auth: false,
          body: { refreshToken: session.refreshToken },
        })) as { accessToken: string; refreshToken: string };
        setSession({ ...session, token: tokens.accessToken, refreshToken: tokens.refreshToken });
        return true;
      } catch {
        return false;
      } finally {
        refreshInFlight = null;
      }
    })();
  }
  return refreshInFlight;
}

function endSession(): never {
  clearSession();
  if (typeof window !== 'undefined' && !/^\/(login|verify-email|reset-password)/.test(window.location.pathname)) {
    // Full reload on purpose: it drops every cached query from the old session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = '/login';
  }
  throw ApiError.unauthorized();
}

async function request<T>(method: Method, path: string, options: RequestOptions = {}): Promise<T> {
  try {
    return (await send(method, path, options)) as T;
  } catch (error) {
    const canRefresh =
      error instanceof ApiError && error.status === 401 && options.auth !== false && !!getSession()?.refreshToken;
    if (!canRefresh) {
      if (error instanceof ApiError && error.status === 401 && options.auth !== false) endSession();
      throw error;
    }
    if (!(await refreshAccessToken())) endSession();
    try {
      return (await send(method, path, options)) as T;
    } catch (retryError) {
      if (retryError instanceof ApiError && retryError.status === 401) endSession();
      throw retryError;
    }
  }
}

export const http = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('POST', path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PATCH', path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PUT', path, { ...options, body }),
  delete: <T>(path: string, options?: RequestOptions) => request<T>('DELETE', path, options),
};
