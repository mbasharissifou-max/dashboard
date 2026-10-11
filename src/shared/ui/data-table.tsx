import { useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
}

export function DataTable<T extends { id: string }>({
  columns,
  rows,
  isLoading,
  emptyMessage = 'No results found.',
  pagination,
  clientPagination,
}: {
  columns: Column<T>[];
  rows: T[];
  isLoading?: boolean;
  emptyMessage?: string;
  pagination?: {
    page: number;
    totalPages: number;
    total: number;
    onPageChange: (page: number) => void;
  };
  clientPagination?: { pageSize: number };
}) {
  const [clientPage, setClientPage] = useState(1);
  const clientTotalPages = clientPagination
    ? Math.max(1, Math.ceil(rows.length / clientPagination.pageSize))
    : 1;
  const visibleRows = clientPagination
    ? rows.slice((clientPage - 1) * clientPagination.pageSize, clientPage * clientPagination.pageSize)
    : rows;
  const effectivePagination = clientPagination
    ? {
        page: Math.min(clientPage, clientTotalPages),
        totalPages: clientTotalPages,
        total: rows.length,
        onPageChange: (page: number) => setClientPage(Math.max(1, Math.min(page, clientTotalPages))),
      }
    : pagination;

  if (isLoading) {
    return (
      <div className="divide-y divide-[rgba(30,58,95,0.06)]">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-2 py-4">
            <div className="h-9 w-9 animate-pulse rounded-full bg-slate-100" />
            <div className="h-4 w-40 animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-sm font-semibold text-text-muted">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      <div className="-mx-2 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[rgba(30,58,95,0.06)]">
            {columns.map((col) => (
              <th
                key={col.key}
                className="whitespace-nowrap px-2 pb-3 text-xs font-black uppercase tracking-wide text-text-muted"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((row) => (
            <tr key={row.id} className="border-b border-[rgba(30,58,95,0.06)] last:border-0">
              {columns.map((col) => (
                <td key={col.key} className={`px-2 py-4 text-sm ${col.className ?? ''}`}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        </table>
      </div>
      {effectivePagination && effectivePagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between border-t border-[rgba(30,58,95,0.06)] pt-4">
          <span className="text-xs font-semibold text-text-muted">
            Showing {visibleRows.length} of {effectivePagination.total}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => effectivePagination.onPageChange(effectivePagination.page - 1)}
              disabled={effectivePagination.page <= 1}
              aria-label="Previous page"
              className="flex h-8 w-8 items-center justify-center rounded-control border border-[rgba(30,58,95,0.12)] text-navy hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <span className="min-w-16 text-center text-xs font-bold text-navy">
              Page {effectivePagination.page} of {effectivePagination.totalPages}
            </span>
            <button
              type="button"
              onClick={() => effectivePagination.onPageChange(effectivePagination.page + 1)}
              disabled={effectivePagination.page >= effectivePagination.totalPages}
              aria-label="Next page"
              className="flex h-8 w-8 items-center justify-center rounded-control border border-[rgba(30,58,95,0.12)] text-navy hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      )}
    </>
  );
}