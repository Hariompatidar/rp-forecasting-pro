import React, { useCallback } from 'react';
import Button from '../../common/Button';
import Input from '../../common/Input';
import { Filter, Columns2, Upload, Plus, Download, Trash2, Search, Menu } from 'lucide-react';
import Tabs from '../../common/Tabs';
import { useState, useEffect } from 'react';
import { debounce } from 'lodash';

export interface ToolbarActionConfig {
  key: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'outline' | 'secondary' | 'danger';
  disabled?: boolean;
  show?: boolean;
}

export interface ToolbarTabConfig {
  key: string;
  label: string;
  icon?: React.ReactNode;
}

export interface CommonToolbarProps {
  search?: string;
  onSearchChange?: (v: string) => void;
  placeholder?: string;
  actions: ToolbarActionConfig[];
  className?: string;
  tabs?: ToolbarTabConfig[];
  selectedTab?: string;
  onTabChange?: (key: string) => void;
}

const CommonToolbar: React.FC<CommonToolbarProps> = ({
  search,
  onSearchChange,
  placeholder = 'Search...',
  actions,
  className = '',
  tabs,
  selectedTab,
  onTabChange,
}) => {
  // Local state for the search input
  const [localSearch, setLocalSearch] = useState(search || '');

  // Update local search when prop changes
  useEffect(() => {
    setLocalSearch(search || '');
  }, [search]);

  // Debounced search handler
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      if (onSearchChange) {
        onSearchChange(value);
      }
    }, 300),
    [onSearchChange]
  );

  // Handle search input change
  const handleSearchChange = (value: string) => {
    setLocalSearch(value);
    debouncedSearch(value);
  };

  return (
    <div className={`w-full flex justify-between items-center flex-col md:flex-row ${className}`}>
      {/* Search always on top, never hidden */}
      {onSearchChange && (
        <div className="w-full relative mb-2">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-neutral-400" />
          </div>
          <Input
            className="!py-1.5 pl-10 max-w-[400px]"
            placeholder={placeholder}
            value={localSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>
      )}
      {/* Actions and tabs row: icons only on mobile, icons+labels on desktop */}
      <div className="flex items-center gap-2 max-w-max">
        {actions.filter(a => a.show !== false).map(action => (
          <Button
            key={action.key}
            variant={action.variant || 'outline'}
            size="sm"
            onClick={action.onClick}
            disabled={action.disabled}
            className={'gap-1'}
          >
            {action.icon}
            <span className="hidden sm:inline">{action.label}</span>
          </Button>
        ))}
        {tabs && tabs.length > 0 && (
          <Tabs
            tabs={tabs}
            selected={selectedTab || ''}
            onChange={onTabChange || (() => {})}
            className="ml-2"
            iconOnly={true}
          />
        )}
      </div>
    </div>
  );
};

export default CommonToolbar; 