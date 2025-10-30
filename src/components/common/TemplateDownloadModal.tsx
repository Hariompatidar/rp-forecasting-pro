import React, { useState, useEffect, useCallback } from 'react';
import { Download, Calendar, Zap, Cloud } from 'lucide-react';
import DraggableModal from './DraggableModal';
import Button from './Button';
import AsyncSelect, { Option } from './AsyncSelect';
import { useGetConsumerInvertersMutation } from '../../service/operations/consumerAPI';
import toast from 'react-hot-toast';

export interface TemplateDownloadModalProps {
  open: boolean;
  onClose: () => void;
  consumerId: string;
  onDownload: (params: {
    startDate?: string;
    endDate?: string;
    inverters?: string[];
    withWeather: boolean;
    consumerId: string;
  }) => Promise<void>;
}

const TemplateDownloadModal: React.FC<TemplateDownloadModalProps> = ({
  open,
  onClose,
  consumerId,
  onDownload,
}) => {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [selectedInverters, setSelectedInverters] = useState<Option[]>([]);
  const [withWeather, setWithWeather] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [inverterOptions, setInverterOptions] = useState<Option[]>([]);

  const getConsumerInverters = useGetConsumerInvertersMutation();

  // Fetch inverter options only once per consumerId
  useEffect(() => {
    if (open && consumerId) {
      getConsumerInverters.mutateAsync(consumerId).then(result => {
        if (result && Array.isArray(result.data)) {
          const options = result.data.map((inverter: any) => ({
            label: inverter.name,
            value: inverter.inverter_id,
          }));
          setInverterOptions(options);
        }
      })
    }
  }, []);

  // Reset modal state on close
  useEffect(() => {
    if (!open) {
      setStartDate('');
      setEndDate('');
      setSelectedInverters([]);
      setWithWeather(false);
      setInverterOptions([]);
    }
  }, [open]);

  const handleDownload = async () => {
    setIsLoading(true);
    try {
      await onDownload({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        inverters: selectedInverters.length > 0 ? selectedInverters.map(inv => inv.value) : undefined,
        withWeather,
        consumerId,
      });
      toast.success('Template downloaded successfully!');
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to download template');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setStartDate('');
    setEndDate('');
    setSelectedInverters([]);
    setWithWeather(false);
    setInverterOptions([]);
    onClose();
  };

  // Always return cached options
  const loadInverterOptions = useCallback(async () => inverterOptions, [inverterOptions]);

  return (
    <DraggableModal
      id={`template-download-modal-${consumerId}`}
      title="Download Generation Template"
      icon={<Download className="w-5 h-5 text-primary-500" />}
      className="!max-w-lg"
      onClose={handleClose}
      zIndex={100}
    >
      <div className="space-y-4">
        <div className="text-sm text-neutral-600 dark:text-neutral-400">
          Configure your template parameters. All fields are optional - if none are selected, a basic template will be generated.
        </div>

        {/* Date Range */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Date Range (Optional)
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                className="w-full px-3 py-2 text-sm border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Inverters */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Inverters (Optional)
          </h4>
          <AsyncSelect
            isMulti
            placeholder="Select inverters (or leave empty for all)"
            loadOptions={loadInverterOptions}
            value={selectedInverters}
            onChange={(value) => setSelectedInverters(Array.isArray(value) ? value : [value])}
            isClearable
          />
          <div className="text-xs text-neutral-500 dark:text-neutral-400">
            TODO: Not working properly.
          </div>
        </div>

        {/* Weather Data */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <Cloud className="w-4 h-4" />
            Weather Data
          </h4>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={withWeather}
              onChange={(e) => setWithWeather(e.target.checked)}
              className="w-4 h-4 text-primary-600 bg-neutral-100 border-neutral-300 rounded focus:ring-primary-500 focus:ring-2"
            />
            <span className="text-sm text-neutral-700 dark:text-neutral-300">
              Include weather data columns (GHI, DHI, DNI, temperature, etc.)
            </span>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button
            variant="outline"
            onClick={handleClose}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleDownload}
            loading={isLoading}
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Template
          </Button>
        </div>
      </div>
    </DraggableModal>
  );
};

export default TemplateDownloadModal; 