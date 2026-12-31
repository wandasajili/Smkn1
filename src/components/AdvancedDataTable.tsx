import { ReactNode, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';
import { EmptyState, cardClass, inputClass } from './UI';

export interface TableColumn<T> {
  key: string;
  label: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T, index: number) => ReactNode;
  className?: string;
}

export interface TableFilterOption {
  label: string;
  value: string;
}

export function AdvancedDataTable<T extends { id: string }>({
  data,
  columns,
  searchPlaceholder = 'Cari data...',
  searchKeys,
  filterLabel,
  filterOptions,
  filterValue,
  onFilterChange,
  emptyTitle = 'Data tidak ditemukan',
  emptyDescription = 'Ubah kata kunci pencarian atau filter untuk melihat hasil lainnya.',
  emptyAction,
  defaultPageSize = 10,
  minWidth = 'min-w-[760px]',
}: {
  data: T[];
  columns: TableColumn<T>[];
  searchPlaceholder?: string;
  searchKeys: (row: T) => string;
  filterLabel?: string;
  filterOptions?: TableFilterOption[];
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  defaultPageSize?: number;
  minWidth?: string;
}) {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? data.filter(row => searchKeys(row).toLowerCase().includes(q))
      : data;

    if (!sortKey) return list;
    const col = columns.find(c => c.key === sortKey);
    if (!col || !col.sortValue) return list;

    return [...list].sort((a, b) => {
      const av = col.sortValue!(a);
      const bv = col.sortValue!(b);
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv), 'id-ID')
        : String(bv).localeCompare(String(av), 'id-ID');
    });
  }, [data, query, searchKeys, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageRows = filtered.slice(startIdx, startIdx + pageSize);

  const handleSort = (col: TableColumn<T>) => {
    if (!col.sortable || !col.sortValue) return;
    if (sortKey === col.key) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(col.key);
      setSortDir('asc');
    }
    setPage(1);
  };

  return (
    <div className={`${cardClass} overflow-hidden`}>
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={searchPlaceholder}
            className={`${inputClass} pl-9`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {filterOptions && onFilterChange && (
            <select
              aria-label={filterLabel || 'Filter'}
              value={filterValue}
              onChange={e => {
                onFilterChange(e.target.value);
                setPage(1);
              }}
              className={`${inputClass} w-auto min-w-[140px]`}
            >
              {filterOptions.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="whitespace-nowrap">Baris:</span>
            <select
              aria-label="Jumlah baris per halaman"
              value={pageSize}
              onChange={e => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-mono focus:outline-none focus:ring-2 focus:ring-primary-500/40"
            >
              {[5, 10, 20, 50].map(sz => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table Body */}
      {filtered.length === 0 ? (
        <div className="p-6">
          <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
        </div>
      ) : (
        <div className="overflow-x-auto max-h-[60vh]">
          <table className={`w-full text-sm text-left ${minWidth}`}>
            <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
              <tr className="density-row">
                {columns.map(col => {
                  const alignClass =
                    col.align === 'center'
                      ? 'text-center justify-center'
                      : col.align === 'right'
                      ? 'text-right justify-end'
                      : 'text-left justify-start';
                  const isSorted = sortKey === col.key;
                  return (
                    <th key={col.key} className={`px-4 py-3 font-semibold ${col.className || ''}`}>
                      {col.sortable && col.sortValue ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col)}
                          className={`inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer ${alignClass} w-full`}
                        >
                          <span>{col.label}</span>
                          {isSorted ? (
                            sortDir === 'asc' ? (
                              <ArrowUp size={13} className="text-primary-500" />
                            ) : (
                              <ArrowDown size={13} className="text-primary-500" />
                            )
                          ) : (
                            <ArrowUpDown size={12} className="text-slate-300 dark:text-slate-600" />
                          )}
                        </button>
                      ) : (
                        <div className={`flex items-center ${alignClass}`}>{col.label}</div>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {pageRows.map((row, idx) => (
                <tr
                  key={row.id}
                  className="density-row hover:bg-primary-50/40 dark:hover:bg-slate-800/60 transition-colors"
                >
                  {columns.map(col => (
                    <td
                      key={col.key}
                      className={`px-4 py-3 ${
                        col.align === 'center'
                          ? 'text-center'
                          : col.align === 'right'
                          ? 'text-right'
                          : ''
                      } ${col.className || ''}`}
                    >
                      {col.render(row, startIdx + idx)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Footer */}
      {filtered.length > 0 && (
        <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="tabular-nums">
            Menampilkan <strong className="text-slate-800 dark:text-slate-100">{startIdx + 1}–{Math.min(startIdx + pageSize, filtered.length)}</strong> dari{' '}
            <strong className="text-slate-800 dark:text-slate-100">{filtered.length}</strong> data
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="px-2.5 font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              aria-label="Halaman berikutnya"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
