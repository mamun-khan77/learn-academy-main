// ========================================================
// KhanAcademy Frontend - Scalable Generic DataTable Component
// Phase 3.5: Dynamic Admin Control Foundation (2026 Redesign)
// ========================================================

import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Inbox,
} from 'lucide-react';

export interface ColumnDef<T> {
  id: string;
  header: string;
  headerBn?: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  className?: string;
  render?: (item: T) => React.ReactNode;
  accessorKey?: keyof T;
}

export interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  keyExtractor: (item: T) => string;
  loading?: boolean;
  pagination?: PaginationProps;
  onPageChange?: (newPage: number) => void;
  onLimitChange?: (newLimit: number) => void;
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (field: string) => void;
  selectable?: boolean;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: () => void;
  emptyMessage?: string;
  emptyMessageBn?: string;
  renderRowActions?: (item: T) => React.ReactNode;
  actionsHeader?: string;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  loading = false,
  pagination,
  onPageChange,
  onLimitChange,
  sortField,
  sortDirection,
  onSort,
  selectable = false,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  emptyMessage = 'No records found',
  emptyMessageBn = 'কোনো তথ্য পাওয়া যায়নি',
  renderRowActions,
  actionsHeader = 'অ্যাকশন',
}: DataTableProps<T>) {
  const isAllSelected =
    data.length > 0 && selectedIds.length === data.length;

  return (
    <div className="card overflow-hidden flex flex-col justify-between shadow-sm">
      {/* Table Surface */}
      <div className="overflow-x-auto overscroll-x-contain min-h-[220px] scrollbar-none">
        <table className="w-full min-w-[720px] text-left text-xs border-collapse">
          {/* Header */}
          <thead className="bg-canvas dark:bg-surface-elevated text-ink-muted dark:text-slate-400 uppercase tracking-wider font-bold border-b border-line dark:border-line-dark">
            <tr>
              {selectable && (
                <th className="py-3 px-4 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={onToggleSelectAll}
                    aria-label="Select all rows"
                    className="h-3.5 w-3.5 rounded border-line dark:border-line-dark text-accent focus:ring-accent cursor-pointer"
                  />
                </th>
              )}

              {columns.map((col) => {
                const isSorted = sortField === col.id;
                return (
                  <th
                    key={col.id}
                    className={`py-3 px-4 ${
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                    } ${col.className || ''}`}
                  >
                    {col.sortable && onSort ? (
                      <button
                        onClick={() => onSort(col.id)}
                        className="inline-flex items-center gap-1 hover:text-ink dark:hover:text-white transition font-bold"
                      >
                        <span>{col.headerBn || col.header}</span>
                        {isSorted ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="h-3 w-3 text-accent" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-accent" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-40" />
                        )}
                      </button>
                    ) : (
                      <span>{col.headerBn || col.header}</span>
                    )}
                  </th>
                );
              })}

              {renderRowActions && (
                <th className="py-3 px-4 text-right font-bold">{actionsHeader}</th>
              )}
            </tr>
          </thead>

          {/* Body */}
          <tbody className="divide-y divide-line dark:divide-line-dark">
            {loading ? (
              // Loading Skeleton Rows
              [...Array(5)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {selectable && (
                    <td className="py-3.5 px-4 text-center">
                      <div className="h-3.5 w-3.5 rounded bg-slate-200 dark:bg-surface-elevated mx-auto" />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.id} className="py-3.5 px-4">
                      <div className="h-3.5 rounded bg-slate-200 dark:bg-surface-elevated w-3/4" />
                    </td>
                  ))}
                  {renderRowActions && (
                    <td className="py-3.5 px-4 text-right">
                      <div className="h-6 w-16 rounded bg-slate-200 dark:bg-surface-elevated ml-auto" />
                    </td>
                  )}
                </tr>
              ))
            ) : data.length === 0 ? (
              // Empty State
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0) + (renderRowActions ? 1 : 0)}
                  className="py-12 text-center text-ink-muted dark:text-slate-400"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-canvas dark:bg-surface-elevated text-ink-muted dark:text-slate-400 border border-line dark:border-line-dark">
                      <Inbox className="h-5 w-5" />
                    </div>
                    <p className="text-xs font-bold text-ink dark:text-white">{emptyMessageBn}</p>
                    <p className="text-[11px] text-ink-muted dark:text-slate-400">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              // Render Data Rows
              data.map((item) => {
                const key = keyExtractor(item);
                const isSelected = selectedIds.includes(key);

                return (
                  <tr
                    key={key}
                    className={`hover:bg-primary/5 dark:hover:bg-surface-elevated/40 transition ${
                      isSelected ? 'bg-accent/10 dark:bg-accent/15' : ''
                    }`}
                  >
                    {selectable && (
                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelect?.(key)}
                          aria-label={`Select item ${key}`}
                          className="h-3.5 w-3.5 rounded border-line dark:border-line-dark text-accent focus:ring-accent cursor-pointer"
                        />
                      </td>
                    )}

                    {columns.map((col) => {
                      let cellContent: React.ReactNode = null;
                      if (col.render) {
                        cellContent = col.render(item);
                      } else if (col.accessorKey) {
                        cellContent = String(item[col.accessorKey] ?? '—');
                      }

                      return (
                        <td
                          key={col.id}
                          className={`py-3.5 px-4 text-ink dark:text-slate-200 ${
                            col.align === 'right'
                              ? 'text-right'
                              : col.align === 'center'
                              ? 'text-center'
                              : 'text-left'
                          } ${col.className || ''}`}
                        >
                          {cellContent}
                        </td>
                      );
                    })}

                    {renderRowActions && (
                      <td className="py-3.5 px-4 text-right">{renderRowActions(item)}</td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {pagination && (
        <div className="p-3 sm:p-4 border-t border-line dark:border-line-dark flex flex-col sm:flex-row items-center justify-between gap-3 bg-canvas/40 dark:bg-surface-elevated/30">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-ink-muted dark:text-slate-400">
            <span className="text-center sm:text-left">
              মোট <strong className="text-ink dark:text-white font-bold">{pagination.total}</strong> টির মধ্যে{' '}
              {pagination.total > 0 ? (pagination.page - 1) * pagination.limit + 1 : 0} -{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} টি প্রদর্শিত
            </span>

            {onLimitChange && (
              <div className="flex items-center gap-1.5 ml-3">
                <span className="text-[11px] font-medium">প্রতি পেজে:</span>
                <select
                  value={pagination.limit}
                  onChange={(e) => onLimitChange(Number(e.target.value))}
                  aria-label="Items per page"
                  className="px-2 py-0.5 rounded-lg border border-line dark:border-line-dark bg-surface dark:bg-surface-elevated text-xs text-ink dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
            )}
          </div>

          {/* Page Controls */}
          {pagination.totalPages > 1 && onPageChange && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => onPageChange(1)}
                disabled={pagination.page <= 1}
                aria-label="First page"
                className="p-1.5 rounded-lg border border-line dark:border-line-dark hover:bg-canvas dark:hover:bg-surface-elevated disabled:opacity-40 transition text-ink dark:text-white"
              >
                <ChevronsLeft className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onPageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
                aria-label="Previous page"
                className="p-1.5 rounded-lg border border-line dark:border-line-dark hover:bg-canvas dark:hover:bg-surface-elevated disabled:opacity-40 transition text-ink dark:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <span className="px-2.5 text-xs font-bold text-ink dark:text-white">
                {pagination.page} / {pagination.totalPages}
              </span>

              <button
                onClick={() => onPageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                aria-label="Next page"
                className="p-1.5 rounded-lg border border-line dark:border-line-dark hover:bg-canvas dark:hover:bg-surface-elevated disabled:opacity-40 transition text-ink dark:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onPageChange(pagination.totalPages)}
                disabled={pagination.page >= pagination.totalPages}
                aria-label="Last page"
                className="p-1.5 rounded-lg border border-line dark:border-line-dark hover:bg-canvas dark:hover:bg-surface-elevated disabled:opacity-40 transition text-ink dark:text-white"
              >
                <ChevronsRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
