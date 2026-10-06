import type { ListQueryParams, PaginatedResponse } from '../../types/pagination';

/** Backend list envelope: `{ items, page, pageSize, total, totalPages }`. */
export interface BackendPage<T> {
  items: T[];
  page: number | string;
  pageSize: number | string;
  total: number;
  totalPages: number;
}

export function listQuery(params: ListQueryParams = {}) {
  return {
    page: params.page,
    pageSize: params.pageSize,
    search: params.search?.trim() || undefined,
    sortBy: params.sortBy,
    sortDir: params.sortDir,
  };
}

export function toPaginated<TIn, TOut>(
  res: BackendPage<TIn>,
  map: (item: TIn) => TOut,
): PaginatedResponse<TOut> {
  return {
    data: res.items.map(map),
    page: Number(res.page),
    pageSize: Number(res.pageSize),
    total: res.total,
    totalPages: res.totalPages,
  };
}

/** Client-side paging for backend endpoints that return a plain array. */
export function paginateLocal<T>(all: T[], params: ListQueryParams = {}): PaginatedResponse<T> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.max(1, params.pageSize ?? 10);
  const start = (page - 1) * pageSize;
  return {
    data: all.slice(start, start + pageSize),
    page,
    pageSize,
    total: all.length,
    totalPages: Math.max(1, Math.ceil(all.length / pageSize)),
  };
}

/** 'full_time' → 'Full Time', 'top_secret' → 'Top Secret' */
export function titleCase(value: string | null | undefined): string {
  if (!value) return '';
  return value
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/** Backend money columns are integer cents; the dashboard shows whole dollars. */
export function centsToDollars(cents: number | null | undefined): number {
  return Math.round((cents ?? 0) / 100);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}
