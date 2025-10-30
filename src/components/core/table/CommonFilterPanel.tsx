import React, { useState, useEffect } from 'react';
import { X, Filter, Search, Calendar, RefreshCw, Save, Trash2 } from 'lucide-react';
import Input from '../../common/Input';
import Button from '../../common/Button';

export interface FilterFieldConfig {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'boolean';
  placeholder?: string;
}

export type FilterValues = Record<string, string>;

type CommonFilterPanelProps = {
  open: boolean;
  onClose: () => void;
  filterFields: FilterFieldConfig[];
  filters: FilterValues;
  onFiltersChange: (filters: FilterValues) => void;
  onApplyFilters: () => void;
  onClearFilters: () => void;
  title?: string;
  entityKey: string;
  defaultFilters?: FilterValues;
  className?: string;
};

const getFiltersKey = (entity: string) => `${entity}TableFilters`;

const CommonFilterPanel: React.FC<CommonFilterPanelProps> = ({
  open,
  onClose,
  filterFields,
  filters,
  onFiltersChange,
  onApplyFilters,
  onClearFilters,
  title = 'Advanced Filters',
  entityKey,
  defaultFilters = {},
  className = ''
}) => {
  const [localFilters, setLocalFilters] = useState<FilterValues>(filters);
  const [activeTab, setActiveTab] = useState<'filters' | 'saved'>('filters');
  const [savedFilters, setSavedFilters] = useState<Array<{ name: string; filters: FilterValues }>>([]);
  const [newFilterName, setNewFilterName] = useState('');

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  // Load saved filters from localStorage
  useEffect(() => {
    if (open) {
      const saved = localStorage.getItem(`${getFiltersKey(entityKey)}_saved`);
      if (saved) {
        try {
          setSavedFilters(JSON.parse(saved));
        } catch (error) {
          console.error('Error loading saved filters:', error);
        }
      }
    }
  }, [open, entityKey]);

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleApply = () => {
    onApplyFilters();
    onClose();
  };

  const handleClear = () => {
    setLocalFilters(defaultFilters);
    onClearFilters();
  };

  const handleSaveFilter = () => {
    if (!newFilterName.trim()) return;
    
    const newSavedFilters = [
      ...savedFilters,
      { name: newFilterName.trim(), filters: localFilters }
    ];
    setSavedFilters(newSavedFilters);
    localStorage.setItem(`${getFiltersKey(entityKey)}_saved`, JSON.stringify(newSavedFilters));
    setNewFilterName('');
  };

  const handleLoadFilter = (savedFilter: FilterValues) => {
    setLocalFilters(savedFilter);
    onFiltersChange(savedFilter);
  };

  const handleDeleteFilter = (index: number) => {
    const newSavedFilters = savedFilters.filter((_, i) => i !== index);
    setSavedFilters(newSavedFilters);
    localStorage.setItem(`${getFiltersKey(entityKey)}_saved`, JSON.stringify(newSavedFilters));
  };

  const getFieldIcon = (type?: string) => {
    switch (type) {
      case 'date':
        return <Calendar className="w-4 h-4" />;
      case 'number':
        return <Search className="w-4 h-4" />;
      default:
        return <Search className="w-4 h-4" />;
    }
  };

  const getFieldType = (type?: string) => {
    switch (type) {
      case 'date':
        return 'date';
      case 'number':
        return 'number';
      default:
        return 'text';
    }
  };

  const getFieldPlaceholder = (type?: string, label?: string) => {
    switch (type) {
      case 'date':
        return 'Select date...';
      case 'number':
        return `Enter ${label?.toLowerCase()}...`;
      default:
        return `Search ${label?.toLowerCase()}...`;
    }
  };

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      {/* Filter Panel */}
      <div 
        className={`fixed top-0 right-0 h-full w-96 max-w-full bg-white dark:bg-neutral-800 shadow-2xl z-50 transform transition-transform duration-300 border-l border-neutral-200 dark:border-neutral-700 ${open ? 'translate-x-0' : 'translate-x-full'} ${className}`}
        style={{ boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-200 dark:border-neutral-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-neutral-700 dark:to-neutral-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Filter className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="font-semibold text-lg text-neutral-900 dark:text-neutral-100">
                {title}
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {filterFields?.length || 0} filter options available
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
          >
            <X className="w-5 h-5 text-neutral-500 dark:text-neutral-300" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-neutral-200 dark:border-neutral-700">
          <button
            onClick={() => setActiveTab('filters')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === 'filters'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            <Filter className="w-4 h-4 inline mr-2" />
            Filters
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === 'saved'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            <Save className="w-4 h-4 inline mr-2" />
            Saved ({savedFilters.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col h-[calc(100vh-200px)]">
          {activeTab === 'filters' ? (
            <>
              {/* Filter Fields */}
              <div className="flex-1 p-6 space-y-6 overflow-y-auto custom-scrollbar">
                {filterFields?.length > 0 ? (
                  <div className="space-y-6">
                    {filterFields.map((field) => (
                      <div key={field.key} className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
                          {getFieldIcon(field.type)}
                          {field.label}
                        </label>
                        <Input
                          type={getFieldType(field.type)}
                          placeholder={getFieldPlaceholder(field.type, field.label)}
                          value={localFilters[field.key] || ''}
                          onChange={(e) => handleFilterChange(field.key, e.target.value)}
                          className="w-full"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <Filter className="w-12 h-12 text-neutral-400 dark:text-neutral-500 mb-4" />
                    <h3 className="text-lg font-medium text-neutral-900 dark:text-neutral-100 mb-2">
                      No filters available
                    </h3>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      Filter fields will appear here when configured
                    </p>
                  </div>
                )}
              </div>

              {/* Save Filter Section */}
              <div className="p-6 border-t border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-700/50">
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      placeholder="Save current filters as..."
                      value={newFilterName}
                      onChange={(e) => setNewFilterName(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleSaveFilter}
                      disabled={!newFilterName.trim()}
                      variant="outline"
                      size="sm"
                    >
                      <Save className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Saved Filters Tab */
            <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
              {savedFilters.length > 0 ? (
                <div className="space-y-3">
                  {savedFilters.map((savedFilter, index) => (
                    <div
                      key={index}
                      className="p-4 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-700/50 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-neutral-900 dark:text-neutral-100">
                          {savedFilter.name}
                        </h4>
                        <button
                          onClick={() => handleDeleteFilter(index)}
                          className="p-1 text-neutral-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="text-xs text-neutral-600 dark:text-neutral-400 mb-3">
                        {Object.entries(savedFilter.filters)
                          .filter(([_, value]) => value)
                          .map(([key, value]) => `${key}: ${value}`)
                          .join(', ') || 'No active filters'}
                      </div>
                      <Button
                        onClick={() => handleLoadFilter(savedFilter.filters)}
                        variant="outline"
                        size="sm"
                        className="w-full"
                      >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Load Filter
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <Save className="w-12 h-12 text-neutral-400 dark:text-neutral-500 mb-4" />
                  <h3 className="text-lg font-medium text-neutral-900 dark:text-neutral-100 mb-2">
                    No saved filters
                  </h3>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    Save your current filters to access them later
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="p-6 border-t border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800">
            <div className="flex gap-3">
              <Button
                onClick={handleClear}
                variant="outline"
                className="flex-1"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Clear All
              </Button>
              <Button
                onClick={handleApply}
                className="flex-1"
              >
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CommonFilterPanel; 