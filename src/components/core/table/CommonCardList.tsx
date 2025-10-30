import React from 'react';
import Spinner from '../../common/Spinner';
import { Link } from 'react-router-dom';

export interface CommonCardListProps {
  data: any[];
  columns: { field: string; headerName: string }[];
  loading?: boolean;
  getRowId: (row: any) => string;
  onRowClick?: (row: any) => void;
  entityLabel?: string;
  page?: number;
  pageSize?: number;
  total?: number;
  totalPages?: number;
  onPageChange?: (page: number, pageSize: number) => void;
  entityKey?: string; // Entity key for constructing detail page path
}

function getDisplayValue(val: any): string {
  if (val == null) return '-';
  if (typeof val === 'object') {
    if ('value' in val) return String(val.value);
    if ('name' in val) return String(val.name);
    if ('id' in val) return String(val.id);
    return JSON.stringify(val);
  }
  return String(val);
}

const CommonCardList: React.FC<CommonCardListProps> = ({
  data,
  columns,
  loading = false,
  getRowId,
  onRowClick,
  entityLabel = 'Item',
  page = 1,
  pageSize = 20,
  total,
  totalPages,
  onPageChange,
  entityKey,
}) => {
  
  if (loading) {
    return <div className="flex items-center justify-center h-64"><Spinner /></div>;
  }
  if (!data || data.length === 0) {
    return <div className="text-center text-neutral-500 py-12">No {entityLabel}s found.</div>;
  }
  // Pagination logic
  // const startIdx = (page - 1) * pageSize;
  // const endIdx = startIdx + pageSize;
  // const pagedData = data.slice(startIdx, endIdx);
  // const totalPages = total ? Math.ceil(total / pageSize) : Math.ceil(data.length / pageSize);

  // Try to use the first column as the card header (e.g., name/title)
  const headerCol = columns[0];
  const otherCols = columns.slice(1);
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 p-2 sm:p-4">
        {data.map((row) => (
          <div
            key={getRowId(row)}
            className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md border border-neutral-200 dark:border-neutral-700 p-4 flex flex-col gap-2 transition-all hover:shadow-xl cursor-pointer"
            onClick={onRowClick ? () => onRowClick(row) : undefined}
          >
            {/* Card header */}
            {headerCol && (
              <div className="mb-2 pb-2 border-b border-neutral-200 dark:border-neutral-700 flex items-center gap-2">
                {entityKey && row.id ? (
                  <Link 
                    to={`/${entityKey}/${row.id}`}
                    className="text-lg font-bold text-primary-700 dark:text-primary-300 truncate hover:underline transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {getDisplayValue(row[headerCol.field])}
                  </Link>
                ) : (
                  <span className="text-lg font-bold text-primary-700 dark:text-primary-300 truncate">
                    {getDisplayValue(row[headerCol.field])}
                  </span>
                )}
              </div>
            )}
            {/* Card body fields */}
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {otherCols.map(col => (
                <div key={col.field} className="flex flex-col min-w-0">
                  <span className="text-xs text-neutral-500 dark:text-neutral-400 font-medium truncate">{col.headerName}</span>
                  <span className="text-sm text-neutral-900 dark:text-neutral-100 font-semibold break-all truncate">
                    {getDisplayValue(row[col.field])}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
     {/* Custom Responsive Pagination Info */}
     {/* {total && (
        <div className="ag-pagination-wrapper p-3 bg-white dark:bg-neutral-800 border-t border-neutral-200 dark:border-neutral-700">
          <div className="ag-pagination-info">
            <span className="ag-pagination-text">
              Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, total)} of {total} records
            </span>
            <span className="hidden sm:inline ag-pagination-text">•</span>
            <span className="ag-pagination-text">Page {page} of {totalPages}</span>
          </div>
          <div className="ag-pagination-text text-xs">
            <span>Page size: {pageSize}</span>
          </div>
        </div>
      )} */}
      
      {/* Custom Responsive Pagination Controls */}
      {totalPages && totalPages > 1 && (
        <div className="ag-pagination-wrapper p-3 bg-white dark:bg-neutral-800 border-t border-neutral-200 dark:border-neutral-700">
          <div className="ag-pagination-controls">
            <div className="ag-pagination-buttons">
              <button
                onClick={() => onPageChange?.(Math.max(1, page - 1), pageSize)}
                disabled={page <= 1}
                className="ag-pagination-button"
              >
                Previous
              </button>
              <span className="ag-pagination-text">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => onPageChange?.(Math.min(totalPages || 0, page + 1), pageSize)}
                disabled={page >= totalPages}
                className="ag-pagination-button"
              >
                Next
              </button>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="ag-pagination-text">Page size:</span>
              <select
                value={pageSize}
                onChange={(e) => onPageChange?.(1, Number(e.target.value))}
                className="ag-pagination-select"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CommonCardList; 