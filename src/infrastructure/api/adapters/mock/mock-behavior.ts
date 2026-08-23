import { ApiError } from '../../errors/api-error';
import type { ListQueryParams, PaginatedResponse } from '../../types/pagination';

/**
 * Simulates realistic network latency. Range is deliberately wide so
 * loading states are actually exercised during development, not just
 * theoretically supported.
 */
export function simulateLatency(minMs = 250, maxMs = 900): Promise<void> {
  const ms = minMs + Math.random() * (maxMs - minMs);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Occasionally throws a server error to force error-state handling to be
 * real, not theoretical. Off by default per-call; opt in for flows that
 * should be hardened against flakiness (mutations especially).
 */
export function maybeFail(failureRate = 0): void {
  if (failureRate > 0 && Math.random() < failureRate) {
    throw ApiError.server('The server hiccuped. Please try again.');
  }
}

export function paginate<T>(
  items: T[],
  params: ListQueryParams = {},
): PaginatedResponse<T> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 20;
  const start = (page - 1) * pageSize;
  const data = items.slice(start, start + pageSize);

  return {
    data,
    page,
    pageSize,
    total: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / pageSize)),
  };
}

export function applySearch<T>(
  items: T[],
  search: string | undefined,
  getSearchableText: (item: T) => string,
): T[] {
  if (!search?.trim()) return items;
  const q = search.trim().toLowerCase();
  return items.filter((item) => getSearchableText(item).toLowerCase().includes(q));
}

export function applySort<T>(
  items: T[],
  sortBy: string | undefined,
  sortDir: 'asc' | 'desc' = 'asc',
  getValue: (item: T, key: string) => string | number,
): T[] {
  if (!sortBy) return items;
  const sorted = [...items].sort((a, b) => {
    const av = getValue(a, sortBy);
    const bv = getValue(b, sortBy);
    if (av < bv) return -1;
    if (av > bv) return 1;
    return 0;
  });
  return sortDir === 'desc' ? sorted.reverse() : sorted;
}
