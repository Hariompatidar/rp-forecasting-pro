import React, { useCallback, useEffect, useState } from 'react';
import AsyncSelect from '../../common/AsyncSelect';
import { Option } from '../../common/AsyncSelect';
import { useGetConsumerInvertersMutation } from '../../../service/operations/consumerAPI';

interface CommonInverterSelectorProps {
  consumerId: string;
  selectedInverters?: Option[];
  onSelectionChange: (inverters: Option[]) => void;
  className?: string;
  disabled?: boolean;
}

const CommonInverterSelector: React.FC<CommonInverterSelectorProps> = ({
  consumerId,
  selectedInverters = [],
  onSelectionChange,
  className = '',
  disabled = false
}) => {
  // API mutation
  const getConsumerInvertersMutation = useGetConsumerInvertersMutation();

  // State for options
  const [inverterOptions, setInverterOptions] = useState<Option[]>([]);
  const [loading, setLoading] = useState(false);

  // Load inverter options when consumerId changes
  useEffect(() => {
    if (consumerId) {
      const loadInverterOptions = async () => {
        try {
          setLoading(true);
          const result = await getConsumerInvertersMutation.mutateAsync(consumerId as any);
          const data = result.data || result;
          const options = data.map((item: any) => ({
            value: item.id,
            label: item.name
          }));
          setInverterOptions(options);
          
          // Reset inverter selections when consumer changes
          onSelectionChange([]);
        } catch (error) {
          console.error('Failed to load inverter options:', error);
        } finally {
          setLoading(false);
        }
      };
      loadInverterOptions();
    } else {
      setInverterOptions([]);
      onSelectionChange([]);
    }
  }, [consumerId]); // Removed onSelectionChange from dependencies

  const handleInvertersChange = useCallback((options: Option[]) => {
    onSelectionChange(options);
  }, [onSelectionChange]);

  // Stable loadOptions function
  const loadOptions = useCallback(async () => {
    const allOptions = [
      { value: 'select-all', label: selectedInverters.length === inverterOptions.length ? 'Unselect All' : 'Select All' },
      ...inverterOptions
    ];
    return allOptions;
  }, [selectedInverters.length, inverterOptions.length, inverterOptions]);

  // Stable onChange handler
  const handleChange = useCallback((newValue: any) => {
    if (!newValue) {
      handleInvertersChange([]);
      return;
    }

    const selectedArray = Array.isArray(newValue) ? newValue : [newValue];
    const hasSelectAll = selectedArray.some((option: Option) => option.value === 'select-all');
    
    if (hasSelectAll) {
      const allSelected = selectedInverters.length === inverterOptions.length;
      if (allSelected) {
        // Unselect all
        handleInvertersChange([]);
      } else {
        // Select all
        handleInvertersChange(inverterOptions);
      }
    } else {
      // Regular selection
      const regularOptions = selectedArray.filter((option: Option) => option.value !== 'select-all');
      handleInvertersChange(regularOptions);
    }
  }, [selectedInverters.length, inverterOptions.length, inverterOptions, handleInvertersChange]);

  return (
    <div className={`space-y-3 ${className}`}>
      <div>
        <AsyncSelect
          loadOptions={loadOptions}
          value={selectedInverters}
          onChange={handleChange}
          placeholder="Select inverters..."
          className="min-h-[2.5rem]"
          isMulti
          isClearable
          isDisabled={disabled || !consumerId || loading}
          isLoading={loading}
        />
      </div>
    </div>
  );
};

export default CommonInverterSelector; 