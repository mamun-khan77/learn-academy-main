// ========================================================
// KhanAcademy Frontend - Search & Filter Control Bar
// Phase 3.5: Dynamic Admin Control Foundation (2026 Redesign)
// ========================================================

import React, { useState, useEffect } from 'react';
import { Search, X, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export interface FilterOption {
  id: string;
  label: string;
  value: string;
  options: Array<{ label: string; value: string }>;
  onChange: (val: string) => void;
}

export interface SearchFilterBarProps {
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  filters?: FilterOption[];
  onReset?: () => void;
  actions?: React.ReactNode;
}

export function SearchFilterBar({
  searchPlaceholder = 'অনুসন্ধান করুন...',
  searchValue = '',
  onSearchChange,
  filters = [],
  onReset,
  actions,
}: SearchFilterBarProps) {
  const [internalSearch, setInternalSearch] = useState(searchValue);

  // Sync external search value
  useEffect(() => {
    setInternalSearch(searchValue);
  }, [searchValue]);

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      if (internalSearch !== searchValue) {
        onSearchChange?.(internalSearch);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [internalSearch, searchValue, onSearchChange]);

  const hasActiveFilters =
    Boolean(internalSearch) || filters.some((f) => Boolean(f.value));

  return (
    <div className="card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 sm:p-4 shadow-sm min-w-0">
      <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
        {/* Search Input */}
        <div className="relative min-w-0 sm:min-w-[220px] max-w-sm w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted dark:text-slate-400" />
          <input
            type="text"
            value={internalSearch}
            onChange={(e) => setInternalSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-8 py-1.5 rounded-xl border border-line dark:border-line-dark bg-canvas dark:bg-surface-elevated text-ink dark:text-white text-xs placeholder:text-ink-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
          />
          {internalSearch && (
            <button
              onClick={() => {
                setInternalSearch('');
                onSearchChange?.('');
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Dynamic Filters */}
        {filters.map((filter) => (
          <div key={filter.id} className="relative">
            <select
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-line dark:border-line-dark bg-canvas dark:bg-surface-elevated text-ink dark:text-white text-xs font-semibold focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition cursor-pointer"
            >
              <option value="">{filter.label}</option>
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value} className="dark:bg-surface-dark">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ))}

        {/* Reset Button */}
        {hasActiveFilters && onReset && (
          <button
            onClick={() => {
              setInternalSearch('');
              onReset();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-danger-600 dark:text-danger-400 hover:bg-danger-50 dark:hover:bg-danger-950/40 transition"
          >
            <RotateCcw className="h-3 w-3" />
            <span>ফিল্টার রিসেট</span>
          </button>
        )}
      </div>

      {/* External Action Slots */}
      {actions && (
        <div className="flex items-center gap-2 shrink-0">{actions}</div>
      )}
    </div>
  );
}
