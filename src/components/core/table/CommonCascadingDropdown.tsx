import React, { useCallback, useEffect, useState } from 'react';
import AsyncSelect from '../../common/AsyncSelect';
import { Option } from '../../common/AsyncSelect';
import { useGetFeederNamesMutation } from '../../../service/operations/feederAPI';
import { useGetConsumerNamesMutation, useGetConsumerInvertersMutation } from '../../../service/operations/consumerAPI';

interface CommonCascadingDropdownProps {
  selectedFeeder?: Option | null;
  selectedConsumer?: Option | null;
  selectedInverters?: Option[];
  onSelectionChange: (selections: {
    feeder?: Option | null;
    consumer?: Option | null;
    inverters?: Option[];
  }) => void;
  className?: string;
  disabled?: boolean;
}

const CommonCascadingDropdown: React.FC<CommonCascadingDropdownProps> = ({
  selectedFeeder,
  selectedConsumer,
  selectedInverters = [],
  onSelectionChange,
  className = '',
  disabled = false
}) => {
  // API mutations
  const getFeederNamesMutation = useGetFeederNamesMutation();
  const getConsumerNamesMutation = useGetConsumerNamesMutation();
  const getConsumerInvertersMutation = useGetConsumerInvertersMutation();

  // State for options
  const [feederOptions, setFeederOptions] = useState<Option[]>([]);
  const [consumerOptions, setConsumerOptions] = useState<Option[]>([]);
  const [inverterOptions, setInverterOptions] = useState<Option[]>([]);

  // Load feeder options on mount
  useEffect(() => {
    const loadFeederOptions = async () => {
      try {
        const result = await getFeederNamesMutation.mutateAsync({} as any);
        const data = result.data || result;
        const options = data.map((item: any) => ({
          value: item.id,
          label: item.name
        }));
        setFeederOptions(options);
        
        // Auto-select if only one feeder
        if (options.length === 1 && !selectedFeeder) {
          onSelectionChange({ feeder: options[0], consumer: null, inverters: [] });
        }
      } catch (error) {
        console.error('Failed to load feeder options:', error);
      }
    };
    loadFeederOptions();
  }, []);

  // Load consumer options when feeder changes
  useEffect(() => {
    if (selectedFeeder) {
      const loadConsumerOptions = async () => {
        try {
          const result = await getConsumerNamesMutation.mutateAsync(selectedFeeder.value as any);
          const data = result.data || result;
          const options = data.map((item: any) => ({
            value: item.id,
            label: item.name
          }));
          setConsumerOptions(options);
          
          // Don't call onSelectionChange here - let user make the selection
        } catch (error) {
          console.error('Failed to load consumer options:', error);
        }
      };
      loadConsumerOptions();
    } else {
      setConsumerOptions([]);
      setInverterOptions([]);
    }
  }, [selectedFeeder]);

  // Load inverter options when consumer changes
  useEffect(() => {
    if (selectedConsumer) {
      const loadInverterOptions = async () => {
        try {
          const result = await getConsumerInvertersMutation.mutateAsync(selectedConsumer.value as any);
          const data = result.data || result;
          const options = data.map((item: any) => ({
            value: item.id,
            label: item.name
          }));
          setInverterOptions(options);
          
          // Don't call onSelectionChange here - let user make the selection
        } catch (error) {
          console.error('Failed to load inverter options:', error);
        }
      };
      loadInverterOptions();
    } else {
      setInverterOptions([]);
    }
  }, [selectedConsumer]);

  const handleFeederChange = useCallback((option: any) => {
    const selectedOption = Array.isArray(option) ? option[0] : option;
    onSelectionChange({ feeder: selectedOption, consumer: null, inverters: [] });
  }, [onSelectionChange]);

  const handleConsumerChange = useCallback((option: any) => {
    const selectedOption = Array.isArray(option) ? option[0] : option;
    onSelectionChange({ 
      feeder: selectedFeeder, 
      consumer: selectedOption, 
      inverters: [] 
    });
  }, [selectedFeeder, onSelectionChange]);

  const handleInvertersChange = useCallback((options: Option[]) => {
    onSelectionChange({ 
      feeder: selectedFeeder, 
      consumer: selectedConsumer, 
      inverters: options 
    });
  }, [selectedFeeder, selectedConsumer, onSelectionChange]);

  // Stable loadOptions functions
  const loadFeederOptions = useCallback(async () => feederOptions, [feederOptions]);
  const loadConsumerOptions = useCallback(async () => consumerOptions, [consumerOptions]);
  const loadInverterOptions = useCallback(async () => {
    const allOptions = [
      { value: 'select-all', label: selectedInverters.length === inverterOptions.length ? 'Unselect All' : 'Select All' },
      ...inverterOptions
    ];
    return allOptions;
  }, [selectedInverters.length, inverterOptions.length, inverterOptions]);

  // Stable onChange handler for inverters
  const handleInvertersChangeCallback = useCallback((newValue: any) => {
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
      {/* Feeder Selection */}
      <div>
        <AsyncSelect
          loadOptions={loadFeederOptions}
          value={selectedFeeder}
          onChange={handleFeederChange}
          placeholder="Select feeder..."
          className="min-h-[2.5rem]"
          isClearable
          isDisabled={disabled}
        />
      </div>

      {/* Consumer Selection */}
      <div>
        <AsyncSelect
          loadOptions={loadConsumerOptions}
          value={selectedConsumer}
          onChange={handleConsumerChange}
          placeholder="Select consumer..."
          className="min-h-[2.5rem]"
          isClearable
          isDisabled={disabled || !selectedFeeder}
        />
      </div>

      {/* Inverter Selection */}
      <div>
        <AsyncSelect
          loadOptions={loadInverterOptions}
          value={selectedInverters}
          onChange={handleInvertersChangeCallback}
          placeholder="Select inverters..."
          className="min-h-[2.5rem]"
          isMulti
          isClearable
          isDisabled={disabled || !selectedConsumer}
        />
        <p className="text-[10px] text-neutral-500 px-2">TODO: Wether to keep inverters multi or single select</p>
      </div>
    </div>
  );
};

export default CommonCascadingDropdown; 