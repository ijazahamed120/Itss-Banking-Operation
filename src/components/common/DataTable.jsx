import React from 'react';
import { LoadingState } from './LoadingState.jsx';
import { EmptyState } from './EmptyState.jsx';
import { cn } from '../../utils/cn.js';

export function DataTable({
  columns = [],
  data = [],
  isLoading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'There are no items to display at this time.',
  onRowClick,
  className = '',
}) {
  if (isLoading) {
    return <LoadingState variant="table" count={4} />;
  }

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className={cn('w-full border border-[#E2E5EA] rounded-lg overflow-x-auto bg-white shadow-sm', className)}>
      <table className="w-full text-left text-sm text-[#111827] border-collapse">
        <thead className="bg-[#F7F8FA] border-b border-[#E2E5EA] text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
          <tr>
            {columns.map((col, idx) => (
              <th
                key={col.key || idx}
                scope="col"
                className={cn('px-4 py-3 font-semibold', col.align === 'right' && 'text-right', col.className)}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E5EA]">
          {data.map((row, rowIdx) => (
            <tr
              key={row.id || rowIdx}
              onClick={() => onRowClick && onRowClick(row)}
              className={cn(
                'hover:bg-slate-50 transition-colors',
                onRowClick && 'cursor-pointer'
              )}
            >
              {columns.map((col, colIdx) => (
                <td
                  key={col.key || colIdx}
                  className={cn(
                    'px-4 py-3.5 text-xs font-normal whitespace-nowrap text-[#111827]',
                    col.align === 'right' && 'text-right',
                    col.className
                  )}
                >
                  {col.render ? col.render(row[col.key], row, rowIdx) : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
