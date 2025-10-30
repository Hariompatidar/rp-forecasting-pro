import React from 'react';
import { X, Columns2, RotateCcw } from 'lucide-react';
import Button from '../../common/Button';

export interface CommonColumnConfig {
  field: string;
  headerName: string;
  visible: boolean;
  cellRenderer?: (params: any) => React.ReactNode;
  valueFormatter?: (params: any) => string;
  minWidth?: number;
}

type CommonColumnSelectorPanelProps = {
  open: boolean;
  onClose: () => void;
  columns: CommonColumnConfig[];
  onColumnsChange: (columns: CommonColumnConfig[]) => void;
  onResetColumns: () => void;
  title?: string;
  entityKey: string;
  defaultColumns: CommonColumnConfig[];
  className?: string;
};

const CommonColumnSelectorPanel: React.FC<CommonColumnSelectorPanelProps> = ({
  open,
  onClose,
  columns,
  onColumnsChange,
  onResetColumns,
  title = 'Columns',
  className = '',
}) => {
  const handleColumnToggle = (field: string) => {
    const newColumns = columns.map(col =>
      col.field === field ? { ...col, visible: !col.visible } : col
    );
    onColumnsChange(newColumns);
  };

  const handleReset = () => {
    onResetColumns();
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-40 transition-opacity duration-200"
          onClick={onClose}
        />
      )}
      <div
        className={`fixed top-0 right-0 h-full w-80 max-w-full bg-white dark:bg-neutral-800 shadow-2xl z-50 transform transition-transform duration-300 border-l border-neutral-200 dark:border-neutral-700 ${
          open ? 'translate-x-0' : 'translate-x-full'
        } ${className}`}
        style={{ boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.10)' }}
      >
        <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800">
          <div className="flex items-center gap-2">
            <Columns2 className="w-5 h-5 text-primary-500 dark:text-primary-400" />
            <span className="font-semibold text-base text-neutral-900 dark:text-neutral-100">{title}</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
          >
            <X className="w-5 h-5 text-neutral-500 dark:text-neutral-300" />
          </button>
        </div>
        <div className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-120px)] custom-scrollbar">
          <div className="space-y-2">
            {columns.map((column) => (
              <div
                key={column.field}
                className="flex items-center justify-between p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800"
              >
                <span className="text-sm font-medium text-neutral-800 dark:text-neutral-100">{column.headerName}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={column.visible}
                    onChange={() => handleColumnToggle(column.field)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-neutral-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary-400 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-neutral-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-neutral-600 peer-checked:bg-primary-500 dark:peer-checked:bg-primary-600"></div>
                </label>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800">
          <Button
            onClick={handleReset}
            variant="outline"
            className="w-full flex items-center justify-center gap-2 py-2 text-sm font-semibold"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset Columns
          </Button>
        </div>
      </div>
    </>
  );
};

export default CommonColumnSelectorPanel;