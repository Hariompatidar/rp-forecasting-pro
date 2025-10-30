import React, { useMemo } from 'react';
import AsyncSelect from '../../common/AsyncSelect';
import { Option } from '../../common/AsyncSelect';

export interface FieldOption {
  value: string;
  label: string;
  isDefault?: boolean;
}

interface CommonFieldsSelectorProps {
  availableFields: FieldOption[];
  defaultFields: string[];
  selectedFields: Option[];
  onFieldsChange: (fields: Option[]) => void;
  label?: string;
  className?: string;
}

const CommonFieldsSelector: React.FC<CommonFieldsSelectorProps> = ({
  availableFields,
  defaultFields,
  selectedFields,
  onFieldsChange,
  label,
  className = ''
}) => {
  // Create field options with Select All option
  const fieldOptions = useMemo(() => {
    const allFieldOptions = availableFields.map(field => ({
      value: field.value,
      label: field.label
    }));

    // Check if all fields are selected
    const allSelected = availableFields.length > 0 && 
      selectedFields.length === availableFields.length &&
      availableFields.every(field => selectedFields.some(selected => selected.value === field.value));

    return [
      {
        value: 'select-all',
        label: allSelected ? 'Unselect All' : 'Select All'
      },
      ...allFieldOptions
    ];
  }, [availableFields, selectedFields]);

  const handleFieldsChange = (newValue: any) => {
    // Handle null case
    if (!newValue) {
      onFieldsChange([]);
      return;
    }

    // Convert to array if single value
    const selectedArray = Array.isArray(newValue) ? newValue : [newValue];
    
    // Handle Select All / Unselect All
    const hasSelectAll = selectedArray.some((option: Option) => option.value === 'select-all');
    const hasUnselectAll = selectedArray.some((option: Option) => option.value === 'select-all' && option.label === 'Unselect All');
    
    if (hasSelectAll) {
      if (hasUnselectAll) {
        // Unselect All - clear all selections
        onFieldsChange([]);
      } else {
        // Select All - select all available fields
        const allFields = availableFields.map(field => ({
          value: field.value,
          label: field.label
        }));
        onFieldsChange(allFields);
      }
    } else {
      // Regular field selection - filter out the select-all option
      const regularFields = selectedArray.filter((option: Option) => option.value !== 'select-all');
      onFieldsChange(regularFields);
    }
  };

  // Get display value - show selected fields or Select All if all are selected
  const displayValue = useMemo(() => {
    const allSelected = availableFields.length > 0 && 
      selectedFields.length === availableFields.length &&
      availableFields.every(field => selectedFields.some(selected => selected.value === field.value));

    if (allSelected) {
      return [{ value: 'select-all', label: 'All Fields Selected' }];
    }
    
    return selectedFields;
  }, [selectedFields, availableFields]);

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
          {label}
        </label>
      )}
      <AsyncSelect
        isMulti
        loadOptions={async () => fieldOptions}
        value={displayValue}
        onChange={handleFieldsChange}
        placeholder="Select fields..."
        className="min-h-[2.5rem]"
      />
    </div>
  );
};

export default CommonFieldsSelector; 