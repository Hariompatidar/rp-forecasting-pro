import React, { useCallback, useMemo, useState } from 'react';
import { format, differenceInDays } from 'date-fns';
import { addDays } from 'date-fns';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import Button from '../../components/common/Button';
import CommonInverterSelector from '../../components/core/table/CommonInverterSelector';
import CommonFieldsSelector, { FieldOption } from '../../components/core/table/CommonFieldsSelector';
import CommonDateRangeSelector, { DateRangeType } from '../../components/core/table/CommonDateRangeSelector';
import CommonDataDisplay from '../../components/core/table/CommonDataDisplay';
import CommonSaveLoadFilters, { SavedFilter } from '../../components/core/table/CommonSaveLoadFilters';
import { useConsumerGenerationQuery } from '../../service/operations/consumerGenerationAPI';
import { useGetConsumerInvertersMutation } from '../../service/operations/consumerAPI';
import { Option } from '../../components/common/AsyncSelect';
import { CommonColumnConfig } from '../../components/core/table/CommonTable';
import { BarChart3, Filter, Save, FolderOpen, Play, RefreshCw, AlertCircle } from 'lucide-react';

// Available fields for selection
const AVAILABLE_FIELDS: FieldOption[] = [
  { value: 'generation', label: 'Generation', isDefault: true },
  { value: 'timestamp', label: 'Timestamp', isDefault: true },
  { value: 'ghi', label: 'GHI' },
  { value: 'dhi', label: 'DHI' },
  { value: 'dni', label: 'DNI' },
  { value: 'clouds', label: 'Clouds' },
  { value: 'temperature', label: 'Temperature' },
  { value: 'wind_speed', label: 'Wind Speed' },
  { value: 'precipitation', label: 'Precipitation' },
  { value: 'relative_humidity', label: 'Relative Humidity' },
];

const DEFAULT_FIELDS = ['generation', 'timestamp'];

// Filter configuration interface for this specific use case
interface ConsumerDataFilter {
  inverters?: Option[];
}

const ConsumerDataAndCharts = () => {
  const { id: consumerId } = useParams<{ id: string }>();

  // State for selections
  const [selections, setSelections] = useState<ConsumerDataFilter>({});
  const [selectedFields, setSelectedFields] = useState<Option[]>(() => 
    AVAILABLE_FIELDS.filter(field => DEFAULT_FIELDS.includes(field.value))
      .map(field => ({ value: field.value, label: field.label }))
  );
  const [dateRange, setDateRange] = useState<DateRangeType>(() => {
    const end = new Date();
    const start = addDays(end, -7);
    return { startDate: start, endDate: end };
  });

  // State for data fetching
  const [fetchParams, setFetchParams] = useState<any | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [tableData, setTableData] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);

  // State for save filter functionality
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [savedFilters, setSavedFilters] = useState<SavedFilter<ConsumerDataFilter>[]>([]);

  // State for validation
  const [validationErrors, setValidationErrors] = useState<{
    inverters?: string;
    fields?: string;
    dateRange?: string;
  }>({});

  // State for filter loading
  const [isLoadingFilter, setIsLoadingFilter] = useState(false);

  // API mutations
  const getConsumerInvertersMutation = useGetConsumerInvertersMutation();

  // Load saved filters from localStorage
  React.useEffect(() => {
    const saved = localStorage.getItem('consumerDataAndChartsSavedFilters');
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
  }, []);

  // Fetch generation data
  const {
    data: apiData,
    isFetching: dataLoading,
    error: apiError
  } = useConsumerGenerationQuery(fetchParams, {
    keepPreviousData: true,
  });

  // Handle data changes from API
  React.useEffect(() => {
    if (apiData && Array.isArray(apiData)) {
      if (page === 1) {
        setTableData(apiData);
      } else {
        setTableData((prev) => [...prev, ...apiData]);
      }
      setHasMore(apiData.length === pageSize);
    }
  }, [apiData, page, pageSize]);

  // Handle API errors
  React.useEffect(() => {
    if (apiError) {
      toast.error(apiError.message || 'Failed to fetch data');
    }
  }, [apiError]);

  // Validate form only when user tries to submit (not on mount)
  const [showValidationErrors, setShowValidationErrors] = useState(false);

  // Handle selection changes
  const handleSelectionChange = useCallback((newSelections: ConsumerDataFilter) => {
    setSelections(newSelections);
    // Clear validation error when user makes a selection
    if (newSelections.inverters && newSelections.inverters.length > 0) {
      setValidationErrors(prev => ({ ...prev, inverters: undefined }));
    }
  }, []);

  // Handle inverter selection changes specifically
  const handleInverterSelectionChange = useCallback((inverters: Option[]) => {
    setSelections(prev => ({ ...prev, inverters }));
    // Clear validation error when user makes a selection
    if (inverters && inverters.length > 0) {
      setValidationErrors(prev => ({ ...prev, inverters: undefined }));
    }
  }, []);

  // Handle fields change
  const handleFieldsChange = useCallback((fields: Option[]) => {
    setSelectedFields(fields);
    // Clear validation error when user makes a selection
    if (fields && fields.length > 0) {
      setValidationErrors(prev => ({ ...prev, fields: undefined }));
    }
  }, []);

  // Handle date range change
  const handleDateRangeChange = useCallback((newDateRange: DateRangeType) => {
    setDateRange(newDateRange);
    // Clear validation error when user makes a selection
    setValidationErrors(prev => ({ ...prev, dateRange: undefined }));
  }, []);

  // Validate form
  const validateForm = useCallback(() => {
    const errors: {
      inverters?: string;
      fields?: string;
      dateRange?: string;
    } = {};

    if (!selections.inverters || selections.inverters.length === 0) {
      errors.inverters = 'Please select at least one inverter';
    }

    if (!selectedFields || selectedFields.length === 0) {
      errors.fields = 'Please select at least one field';
    }

    if (!dateRange.startDate || !dateRange.endDate) {
      errors.dateRange = 'Please select a date range';
    } else if (differenceInDays(dateRange.endDate, dateRange.startDate) > 31) {
      errors.dateRange = 'Date range cannot exceed 31 days';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [selections.inverters, selectedFields, dateRange]);

  // Handle Go button click
  const handleGo = useCallback(() => {
    setShowValidationErrors(true); // Show validation errors when user clicks Fetch Data
    if (!validateForm()) {
      return;
    }

    const { inverters } = selections;
    
    setPage(1);
    setFetchParams({
      consumerId: consumerId,
      inverterIds: inverters!.map((i) => i.value),
      fields: selectedFields.map((f) => f.value),
      startDate: format(dateRange.startDate, 'yyyy-MM-dd'),
      endDate: format(dateRange.endDate, 'yyyy-MM-dd'),
      page: 1,
      pageSize,
    });
  }, [selections, selectedFields, dateRange, pageSize, consumerId, validateForm]);

  // Handle load more for infinite scroll
  const handleLoadMore = useCallback(() => {
    if (!hasMore || dataLoading) return;
    const nextPage = page + 1;
    setPage(nextPage);
    setFetchParams((prev: any) => ({ ...prev, page: nextPage }));
  }, [hasMore, dataLoading, page]);

  // Smart filter loading functionality
  const handleLoadFilter = useCallback(async (filter: SavedFilter<ConsumerDataFilter>) => {
    setIsLoadingFilter(true);
    
    try {
      // Set non-dependent values immediately
      setSelectedFields(filter.selectedFields);
      setDateRange(filter.dateRange);
      
      // Validate and apply inverter selections
      if (filter.selections.inverters && filter.selections.inverters.length > 0) {
        // Fetch current inverter data to validate saved selections
        const result = await getConsumerInvertersMutation.mutateAsync(consumerId as any);
        const currentInverters = result.data || result;
        
        // Find which saved inverters still exist in current data
        const validInverters = filter.selections.inverters.filter(savedInverter => 
          currentInverters.some((currentInverter: any) => currentInverter.id === savedInverter.value)
        );
        
        if (validInverters.length > 0) {
          // Apply only valid inverters
          setSelections({ inverters: validInverters });
          toast.success(`Filter "${filter.name}" loaded successfully! Applied ${validInverters.length} of ${filter.selections.inverters.length} inverters.`);
        } else {
          // No valid inverters found
          setSelections({ inverters: [] });
          toast.error(`Filter "${filter.name}" loaded, but none of the saved inverters are available. Please select new inverters.`);
        }
      } else {
        // No inverters in saved filter
        setSelections({ inverters: [] });
        toast.success(`Filter "${filter.name}" loaded successfully!`);
      }
    } catch (error) {
      console.error('Error loading filter:', error);
      toast.error('Failed to load filter. Please try again.');
      
      // Still apply non-dependent values even if inverter validation fails
      setSelectedFields(filter.selectedFields);
      setDateRange(filter.dateRange);
      setSelections({ inverters: [] });
    } finally {
      setIsLoadingFilter(false);
    }
  }, [consumerId, getConsumerInvertersMutation]);

  // Table columns configuration
  const tableColumns: CommonColumnConfig[] = useMemo(() => {
    const columns = selectedFields.map((f) => ({
      field: f.value,
      headerName: f.label,
      visible: true,
    }));
    return columns;
  }, [selectedFields]);

  // Handle page change
  const handlePageChange = useCallback((newPage: number, newPageSize: number) => {
    setPage(newPage);
    setPageSize(newPageSize);
    if (fetchParams) {
      setFetchParams((prev: any) => ({ ...prev, page: newPage, pageSize: newPageSize }));
    }
  }, [fetchParams]);

  // Handle view change
  const handleViewChange = useCallback((view: 'chart' | 'table') => {
    // You can add any logic here when view changes
  }, []);

  if (!consumerId) {
    return (
      <div className="min-h-dvh bg-neutral-100 dark:bg-neutral-900 p-2 sm:p-4 w-full">
        <div className="bg-white dark:bg-neutral-800 rounded-xl shadow border border-neutral-200 dark:border-neutral-700 p-8 text-center">
          <h3 className="text-lg font-medium text-neutral-900 dark:text-neutral-100 mb-2">
            Consumer ID not found
          </h3>
          <p className="text-neutral-600 dark:text-neutral-400">
            Please provide a valid consumer ID in the URL.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-neutral-100 dark:bg-neutral-900 p-2 sm:p-4 w-full">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white mb-1">Consumer Data & Charts</h1>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">Analyze consumer generation data with interactive charts and tables</p>
        </div>
        <div className="flex items-center gap-2">
          {isLoadingFilter && (
            <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-md text-sm">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Loading filter...
            </div>
          )}
          <Button
            onClick={() => setShowSaveModal(true)}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            disabled={isLoadingFilter}
          >
            <Save className="w-4 h-4" />
            Save Filter
          </Button>
          {savedFilters.length > 0 && (
            <Button
              onClick={() => setShowSaveModal(true)}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
              disabled={isLoadingFilter}
            >
              <FolderOpen className="w-4 h-4" />
              Load Filter ({savedFilters.length})
            </Button>
          )}
        </div>
      </div>
      
      <div className="bg-white dark:bg-neutral-800 rounded-xl shadow border border-neutral-200 dark:border-neutral-700 p-0">
        {/* Minimal Filters Section */}
        <div className="p-6 border-b border-neutral-200 dark:border-neutral-700">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-neutral-100 dark:bg-neutral-700 rounded-lg flex items-center justify-center">
                <Filter className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                  Data Filters
                </h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  Configure your analysis parameters for consumer {consumerId}
                </p>
              </div>
            </div>
          </div>
          
          {/* Filter Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Inverter Selection - 4 columns */}
            <div className="lg:col-span-4">
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <div className="w-2 h-2 bg-neutral-500 rounded-full"></div>
                  Inverters <span className="text-red-500">*</span>
                </h3>
                <CommonInverterSelector
                  consumerId={consumerId}
                  selectedInverters={selections.inverters || []}
                  onSelectionChange={handleInverterSelectionChange}
                  disabled={isLoadingFilter}
                />
                {showValidationErrors && validationErrors.inverters && (
                  <div className="flex items-center gap-2 text-red-500 text-sm mt-2">
                    <AlertCircle className="w-4 h-4" />
                    {validationErrors.inverters}
                  </div>
                )}
              </div>
            </div>

            {/* Data Fields - 3 columns */}
            <div className="lg:col-span-3">
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <div className="w-2 h-2 bg-neutral-500 rounded-full"></div>
                  Data Fields <span className="text-red-500">*</span>
                </h3>
                <CommonFieldsSelector
                  availableFields={AVAILABLE_FIELDS}
                  defaultFields={DEFAULT_FIELDS}
                  selectedFields={selectedFields}
                  onFieldsChange={handleFieldsChange}
                  label=""
                />
                {showValidationErrors && validationErrors.fields && (
                  <div className="flex items-center gap-2 text-red-500 text-sm mt-2">
                    <AlertCircle className="w-4 h-4" />
                    {validationErrors.fields}
                  </div>
                )}
              </div>
            </div>

            {/* Date Range - 3 columns */}
            <div className="lg:col-span-3">
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <div className="w-2 h-2 bg-neutral-500 rounded-full"></div>
                  Date Range <span className="text-red-500">*</span>
                </h3>
                <CommonDateRangeSelector
                  dateRange={dateRange}
                  onDateRangeChange={handleDateRangeChange}
                  label=""
                  maxDays={31}
                />
                {showValidationErrors && validationErrors.dateRange && (
                  <div className="flex items-center gap-2 text-red-500 text-sm mt-2">
                    <AlertCircle className="w-4 h-4" />
                    {validationErrors.dateRange}
                  </div>
                )}
              </div>
            </div>

            {/* Action Button - 2 columns */}
            <div className="lg:col-span-2">
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <div className="w-2 h-2 bg-neutral-500 rounded-full"></div>
                  Actions
                </h3>
                <Button
                  onClick={handleGo}
                  variant="primary"
                  disabled={!selections.inverters || selections.inverters.length === 0 || selectedFields.length === 0 || isLoadingFilter}
                  className="w-full flex items-center justify-center gap-2 h-10"
                >
                  <Play className="w-4 h-4" />
                  Fetch Data
                </Button>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm text-neutral-600 dark:text-neutral-400">
                {selections.inverters && selections.inverters.length > 0 && (
                  <span className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-700 px-2 py-1 rounded-md">
                    <div className="w-1.5 h-1.5 bg-neutral-500 rounded-full flex-shrink-0"></div>
                    <span>{selections.inverters.length} Inverter{selections.inverters.length > 1 ? 's' : ''}</span>
                  </span>
                )}
                {selectedFields.length > 0 && (
                  <span className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-700 px-2 py-1 rounded-md">
                    <div className="w-1.5 h-1.5 bg-neutral-500 rounded-full flex-shrink-0"></div>
                    <span>{selectedFields.length} Field{selectedFields.length > 1 ? 's' : ''}</span>
                  </span>
                )}
                {dateRange.startDate && dateRange.endDate && (
                  <span className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-700 px-2 py-1 rounded-md">
                    <div className="w-1.5 h-1.5 bg-neutral-500 rounded-full flex-shrink-0"></div>
                    <span>{format(dateRange.startDate, 'MMM dd')} - {format(dateRange.endDate, 'MMM dd, yyyy')}</span>
                  </span>
                )}
              </div>
              
              {tableData.length > 0 && (
                <div className="text-sm text-neutral-600 dark:text-neutral-400 font-medium bg-neutral-50 dark:bg-neutral-700 px-3 py-1 rounded-md self-start sm:self-auto">
                  {tableData.length} data points loaded
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Data Display Section */}
    <div className="p-6">
          <CommonDataDisplay
            data={tableData}
            columns={tableColumns}
            loading={dataLoading}
            chartType="line"
            height={500}
            showTabs={true}
            defaultView="chart"
            onViewChange={handleViewChange}
            tableProps={{
              page,
              pageSize,
              onPageChange: handlePageChange,
              entityKey: "consumer-generation"
            }}
            allowedChartTypes={['area', 'line', 'bar']}
          />

          {/* Load More Button */}
          {hasMore && !dataLoading && tableData.length > 0 && (
            <div className="flex justify-center mt-6">
              <Button onClick={handleLoadMore} className="px-6">
                Load More Data
              </Button>
            </div>
          )}

          {/* No Data State */}
          {!dataLoading && tableData.length === 0 && fetchParams && (
            <div className="bg-neutral-50 dark:bg-neutral-700 rounded-lg p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-neutral-200 dark:bg-neutral-600 rounded-full flex items-center justify-center">
                <BarChart3 className="w-8 h-8 text-neutral-400 dark:text-neutral-500" />
              </div>
              <h3 className="text-lg font-medium text-neutral-900 dark:text-neutral-100 mb-2">
                No data found
              </h3>
              <p className="text-neutral-600 dark:text-neutral-400">
                No data available for the selected filters. Try adjusting your selection or date range.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Save/Load Filter Modal */}
      <CommonSaveLoadFilters
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        currentSelections={selections}
        currentSelectedFields={selectedFields}
        currentDateRange={dateRange}
        onLoadFilter={handleLoadFilter}
        storageKey="consumerDataAndChartsSavedFilters"
        title="Save & Load Filters"
        loadingStep={isLoadingFilter ? 'loading' : 'none'}
      />
    </div>
  );
};

export default ConsumerDataAndCharts; 