import React, { useMemo, useCallback, useState, useImperativeHandle, forwardRef } from 'react';
import { AgGridReact } from '@ag-grid-community/react';
import { ModuleRegistry, ColDef, GetRowIdParams, PaginationChangedEvent, ColumnMovedEvent, GridOptions } from '@ag-grid-community/core';
import { ClientSideRowModelModule } from '@ag-grid-community/client-side-row-model';
import Spinner from '../../common/Spinner';
import CommonColumnSelectorPanel, { CommonColumnConfig } from './CommonColumnSelectorPanel';
import CommonFilterPanel, { FilterFieldConfig, FilterValues } from './CommonFilterPanel';
import '@ag-grid-community/styles/ag-grid.css';
import '@ag-grid-community/styles/ag-theme-alpine.css';
import { useGridTheme } from '../../../hooks/useGridTheme';
import './CommonTable.css';

ModuleRegistry.registerModules([ClientSideRowModelModule]);

export type { CommonColumnConfig };

export interface CommonTableProps {
  columns: CommonColumnConfig[];
  defaultColumns: CommonColumnConfig[];
  data: any[];
  filterFields: FilterFieldConfig[];
  filters: FilterValues;
  defaultFilters?: FilterValues;
  onFiltersChange: (filters: FilterValues) => void;
  onApplyFilters: () => void;
  onClearFilters: () => void;
  columnSelectorTitle?: string;
  filterPanelTitle?: string;
  loading?: boolean;
  onSelectionChanged?: (selectedIds: string[]) => void;
  rowIdField?: string;
  gridOptions?: GridOptions;
  entityKey: string;
  page?: number;
  pageSize?: number;
  total?: number;
  totalPages?: number;
  onPageChange?: (page: number, pageSize: number) => void;
  toolbar?: React.ReactNode;
  onRowClick?: (row: any) => void;
  className?: string;
  refFilterPanel?: React.Ref<{ openPanel: () => void }>;
  refColumnPanel?: React.Ref<{ openPanel: () => void }>;
  onColumnsChange?: (columns: CommonColumnConfig[]) => void;
  onResetColumns?: () => void;
  // ag-Grid passthrough props
  [key: string]: any;
}

const getColumnOrderKey = (entity: string) => `${entity}TableColumnOrder`;

const CommonTable = forwardRef<any, CommonTableProps>(({
  columns,
  defaultColumns,
  data,
  filterFields,
  filters,
  defaultFilters = {},
  onFiltersChange,
  onApplyFilters,
  onClearFilters,
  columnSelectorTitle,
  filterPanelTitle,
  loading,
  onSelectionChanged,
  rowIdField = 'id',
  gridOptions = {},
  entityKey,
  page = 1,
  pageSize = 50,
  total,
  totalPages,
  onPageChange,
  toolbar,
  onRowClick,
  className = '',
  refFilterPanel,
  refColumnPanel,
  onColumnsChange,
  onResetColumns,
  ...agGridProps
}, ref) => {
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showColumnsPanel, setShowColumnsPanel] = useState(false);
  const { gridTheme } = useGridTheme();

  console.log("Data length", data.length);

  // Expose openPanel methods to parent via refs
  useImperativeHandle(refFilterPanel, () => ({ openPanel: () => setShowFilterPanel(true) }), []);
  useImperativeHandle(refColumnPanel, () => ({ openPanel: () => setShowColumnsPanel(true) }), []);

  // ag-Grid columnDefs
  const columnDefs = useMemo<ColDef[]>(() => {
    const visibleFields = columns.filter((c: any) => c.visible).map((c: any) => c.field);
    return [
      {
        headerName: '',
        checkboxSelection: true,
        headerCheckboxSelection: true,
        headerCheckboxSelectionFilteredOnly: true,
        width: 50,
        minWidth: 50,
        pinned: 'left',
        suppressMenu: true,
      },
      ...columns
        .filter((col: any) => visibleFields.includes(col.field))
        .map((col: any) => ({
          ...col,
          filter: 'agTextColumnFilter',
          minWidth: col.minWidth || 120,
          flex: 1,
          resizable: true,
        })),
    ];
  }, [columns]);

  const handleSelection = useCallback((event: any) => {
    if (onSelectionChanged) {
      const selectedNodes = event.api.getSelectedNodes();
      const selectedIds = selectedNodes.map((node: any) => node.id);
      onSelectionChanged(selectedIds);
    }
  }, [onSelectionChanged]);

  // Save column order to localStorage on move
  const onColumnMoved = useCallback((event: ColumnMovedEvent) => {
    if (event.source === 'uiColumnMoved') {
      const columnState = event.api.getColumnState();
      const visibleFields = columns.filter((c: any) => c.visible).map((c: any) => c.field);
      const newOrder = columnState
        .map(s => s.colId)
        .filter(colId => colId && visibleFields.includes(colId));
      localStorage.setItem(getColumnOrderKey(entityKey), JSON.stringify(newOrder));
    }
  }, [entityKey, columns]);

  const agGridRef = React.useRef<AgGridReact>(null);

  // Row click handler
  const onRowClicked = useCallback((event: any) => {
    if (onRowClick) {
      onRowClick(event.data);
    }
  }, [onRowClick]);

  if (loading) {
    return <div className="flex items-center justify-center h-full"><Spinner /></div>;
  }

  return (
    <div className={`relative w-full ${gridTheme} ${className}`} style={{ height: '100%' }}>
      {/* Toolbar */}
      {toolbar && <div className="mb-2">{toolbar}</div>}
      {/* Filter Panel */}
      <CommonFilterPanel
        open={showFilterPanel}
        onClose={() => setShowFilterPanel(false)}
        filterFields={filterFields}
        filters={filters}
        onFiltersChange={onFiltersChange}
        onApplyFilters={onApplyFilters}
        onClearFilters={onClearFilters}
        title={filterPanelTitle}
        entityKey={entityKey}
        defaultFilters={defaultFilters}
      />
      {/* Column Selector Panel */}
      <CommonColumnSelectorPanel
        open={showColumnsPanel}
        onClose={() => setShowColumnsPanel(false)}
        columns={columns}
        onColumnsChange={onColumnsChange || (() => {})}
        onResetColumns={onResetColumns || (() => {})}
        title={columnSelectorTitle}
        entityKey={entityKey}
        defaultColumns={defaultColumns}
      />
      {/* Table */}
      <div className={`${gridTheme} w-full`} style={{ height: total && totalPages && totalPages > 1 ? 'calc(100% - 90px)' : '100%' }}>
        <AgGridReact
          ref={agGridRef}
          key={(columns as any[]).map((c: any) => c.field + c.visible).join('-') + '-' + (data?.length || 0)}
          columnDefs={columnDefs}
          rowData={data}
          gridOptions={{
            ...gridOptions,
            rowSelection: 'multiple',
            suppressRowClickSelection: true,
            pagination: false, // Disable default pagination
            ...agGridProps.gridOptions,
          }}
          onSelectionChanged={handleSelection}
          onColumnMoved={onColumnMoved}
          onRowClicked={onRowClicked}
          {...agGridProps}
        />
      </div>
      
      {/* Custom Responsive Pagination Info */}
      {total && (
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
      )}
      
      {/* Custom Responsive Pagination Controls */}
      {totalPages > 1 && (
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
                onClick={() => onPageChange?.(Math.min(totalPages, page + 1), pageSize)}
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
    </div>
  );
});

export default CommonTable;