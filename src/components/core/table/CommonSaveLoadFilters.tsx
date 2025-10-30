import React, { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import Button from '../../common/Button';
import { Save, FolderOpen, Trash2, X } from 'lucide-react';
import { Option } from '../../common/AsyncSelect';
import { FieldOption } from './CommonFieldsSelector';
import { DateRangeType } from './CommonDateRangeSelector';

// Generic filter interface that can be extended
export interface SavedFilter<T = any> {
  id: string;
  name: string;
  selections: T;
  selectedFields: Option[];
  dateRange: DateRangeType;
  createdAt: Date;
}

interface CommonSaveLoadFiltersProps<T = any> {
  isOpen: boolean;
  onClose: () => void;
  currentSelections: T;
  currentSelectedFields: Option[];
  currentDateRange: DateRangeType;
  onLoadFilter: (filter: SavedFilter<T>) => void;
  storageKey: string;
  title?: string;
  loadingStep?: 'none' | string;
}

const CommonSaveLoadFilters = <T extends Record<string, any>>({
  isOpen,
  onClose,
  currentSelections,
  currentSelectedFields,
  currentDateRange,
  onLoadFilter,
  storageKey,
  title = 'Save & Load Filters',
  loadingStep = 'none'
}: CommonSaveLoadFiltersProps<T>) => {
  const [newFilterName, setNewFilterName] = useState('');
  const [savedFilters, setSavedFilters] = useState<SavedFilter<T>[]>([]);

  // Load saved filters from localStorage
  useEffect(() => {
    if (isOpen) {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setSavedFilters(parsed.map((filter: any) => ({
            ...filter,
            createdAt: new Date(filter.createdAt),
            dateRange: {
              startDate: new Date(filter.dateRange.startDate),
              endDate: new Date(filter.dateRange.endDate)
            }
          })));
        } catch (error) {
          console.error('Error loading saved filters:', error);
        }
      }
    }
  }, [isOpen, storageKey]);

  // Save filter functionality
  const handleSaveFilter = useCallback(() => {
    if (!newFilterName.trim()) {
      toast.error('Please enter a filter name');
      return;
    }

    const newFilter: SavedFilter<T> = {
      id: Date.now().toString(),
      name: newFilterName.trim(),
      selections: currentSelections,
      selectedFields: currentSelectedFields,
      dateRange: currentDateRange,
      createdAt: new Date()
    };

    const updatedFilters = [...savedFilters, newFilter];
    setSavedFilters(updatedFilters);
    localStorage.setItem(storageKey, JSON.stringify(updatedFilters));
    
    setNewFilterName('');
    onClose();
    toast.success('Filter saved successfully!');
  }, [newFilterName, currentSelections, currentSelectedFields, currentDateRange, savedFilters, storageKey, onClose]);

  // Load filter functionality
  const handleLoadFilter = useCallback((filter: SavedFilter<T>) => {
    onLoadFilter(filter);
    onClose();
    toast.success(`Filter "${filter.name}" loaded successfully!`);
  }, [onLoadFilter, onClose]);

  // Delete filter functionality
  const handleDeleteFilter = useCallback((filterId: string) => {
    const updatedFilters = savedFilters.filter(f => f.id !== filterId);
    setSavedFilters(updatedFilters);
    localStorage.setItem(storageKey, JSON.stringify(updatedFilters));
    toast.success('Filter deleted successfully!');
  }, [savedFilters, storageKey]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-md w-full max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-neutral-200 dark:border-neutral-700">
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-full transition-colors"
            disabled={loadingStep !== 'none'}
          >
            <X className="w-5 h-5 text-neutral-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Save New Filter */}
          <div className="space-y-3">
            <h4 className="font-medium text-neutral-900 dark:text-neutral-100">Save Current Filter</h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter filter name..."
                value={newFilterName}
                onChange={(e) => setNewFilterName(e.target.value)}
                className="flex-1 px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-neutral-500"
                disabled={loadingStep !== 'none'}
              />
              <Button
                onClick={handleSaveFilter}
                disabled={!newFilterName.trim() || loadingStep !== 'none'}
                size="sm"
              >
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Load Saved Filters */}
          {savedFilters.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium text-neutral-900 dark:text-neutral-100">Saved Filters</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {savedFilters.map((filter) => (
                  <div
                    key={filter.id}
                    className="flex items-center justify-between p-3 border border-neutral-200 dark:border-neutral-700 rounded-md hover:bg-neutral-50 dark:hover:bg-neutral-700/50"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-neutral-900 dark:text-neutral-100">
                        {filter.name}
                      </div>
                      <div className="text-xs text-neutral-600 dark:text-neutral-400">
                        {format(filter.createdAt, 'MMM dd, yyyy HH:mm')}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        onClick={() => handleLoadFilter(filter)}
                        variant="outline"
                        size="sm"
                        disabled={loadingStep !== 'none'}
                      >
                        <FolderOpen className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => handleDeleteFilter(filter.id)}
                        variant="outline"
                        size="sm"
                        className="text-red-500 hover:text-red-700"
                        disabled={loadingStep !== 'none'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {savedFilters.length === 0 && (
            <div className="text-center py-8 text-neutral-500 dark:text-neutral-400">
              <Save className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No saved filters yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommonSaveLoadFilters; 