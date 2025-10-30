import React, { useMemo, useState } from "react";
import { useGetFeederNamesMutation } from "../../../service/operations/feederAPI";
import {
  useGetConsumerNamesMutation,
  useGetConsumerInvertersMutation,
} from "../../../service/operations/consumerAPI";
import { useGetDashboardDetailedQuery } from "../../../service/operations/dashboardAPI";
import CommonDataDisplay from "../../../components/core/table/CommonDataDisplay";
import { format, subDays } from "date-fns";
import {
  Building2,
  Users,
  Cpu,
  TrendingUp,
  Activity,
  BarChart3,
  Zap,
  Calendar,
  Save,
  Trash2,
} from "lucide-react";

interface DashboardDetailedProps {
  consumerId?: string; // Optional consumer ID for consumer-specific view
  showFilters?: boolean; // Whether to show filter controls (save/clear/autosave)
  showFeederSelection?: boolean; // Whether to show feeder selection
  showConsumerSelection?: boolean; // Whether to show consumer selection
}

const DashboardDetailed: React.FC<DashboardDetailedProps> = ({ 
  consumerId, 
  showFilters = true, 
  showFeederSelection = true, 
  showConsumerSelection = true 
}) => {
  const [selectedFeeder, setSelectedFeeder] = useState<string>("");
  const [selectedConsumer, setSelectedConsumer] = useState<string>(consumerId || "");
  const [selectedInverter, setSelectedInverter] = useState<string>("");
  const [interval, setInterval] = useState<"15min" | "1hour" | "1day">("15min");
  const [unit, setUnit] = useState<"power" | "energy">("energy");
  const [startDate, setStartDate] = useState<string>(
    format(subDays(new Date(), 7), "yyyy-MM-dd")
  );
  const [endDate, setEndDate] = useState<string>(
    format(subDays(new Date(), -7), "yyyy-MM-dd")
  );
  const [autoSave, setAutoSave] = useState<boolean>(false);

  // Load saved filters from localStorage (only when filters are enabled)
  React.useEffect(() => {
    if (!showFilters) return;
    
    const savedFilters = localStorage.getItem('dashboardDetailedFilters');
    if (savedFilters) {
      try {
        const filters = JSON.parse(savedFilters);
        if (showFeederSelection && filters.selectedFeeder) setSelectedFeeder(filters.selectedFeeder);
        if (filters.interval) setInterval(filters.interval);
        if (filters.unit) setUnit(filters.unit);
        if (filters.startDate) setStartDate(filters.startDate);
        if (filters.endDate) setEndDate(filters.endDate);
        if (filters.autoSave !== undefined) setAutoSave(filters.autoSave);
        // Store consumer and inverter for later loading
        if (showConsumerSelection && filters.selectedConsumer) {
          setTimeout(() => setSelectedConsumer(filters.selectedConsumer), 100);
        }
        if (filters.selectedInverter) {
          setTimeout(() => setSelectedInverter(filters.selectedInverter), 200);
        }
      } catch (error) {
        console.error('Error loading saved filters:', error);
      }
    }
  }, [showFilters, showFeederSelection, showConsumerSelection]);

  // Save filters to localStorage (only when filters are enabled)
  const saveFilters = () => {
    if (!showFilters) return;
    
    const filters = {
      selectedFeeder,
      selectedConsumer,
      selectedInverter,
      interval,
      unit,
      startDate,
      endDate,
      autoSave,
    };
    localStorage.setItem('dashboardDetailedFilters', JSON.stringify(filters));
  };

  // Clear filters and reset to defaults (only when filters are enabled)
  const clearFilters = () => {
    if (!showFilters) return;
    
    if (showConsumerSelection) setSelectedConsumer("");
    setSelectedInverter("");
    setInterval("15min");
    setUnit("energy");
    setStartDate(format(subDays(new Date(), 7), "yyyy-MM-dd"));
    setEndDate(format(subDays(new Date(), -7), "yyyy-MM-dd"));
    localStorage.removeItem('dashboardDetailedFilters');
  };

  // Auto-save filters when autoSave is enabled (only when filters are enabled)
  React.useEffect(() => {
    if (showFilters && autoSave) {
      const filters = {
        selectedFeeder,
        selectedConsumer,
        selectedInverter,
        interval,
        unit,
        startDate,
        endDate,
        autoSave,
      };
      localStorage.setItem('dashboardDetailedFilters', JSON.stringify(filters));
    }
  }, [selectedFeeder, selectedConsumer, selectedInverter, interval, unit, startDate, endDate, autoSave, showFilters]);

  // Use the names APIs instead of list APIs
  const { mutateAsync: getFeederNames } = useGetFeederNamesMutation();
  const { mutateAsync: getConsumerNames } = useGetConsumerNamesMutation();
  const { mutateAsync: getConsumerInverters } =
    useGetConsumerInvertersMutation();

  // State for options
  const [feedersData, setFeedersData] = useState<any[]>([]);
  const [consumersData, setConsumersData] = useState<any[]>([]);
  const [invertersData, setInvertersData] = useState<any[]>([]);

  // Load feeder names on component mount (only when feeder selection is enabled)
  React.useEffect(() => {
    if (!showFeederSelection) return;
    
    const loadFeederNames = async () => {
      try {
        const result = await getFeederNames();
        const data = result.data || result;
        setFeedersData(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load feeder names:", error);
        setFeedersData([]);
      }
    };
    loadFeederNames();
  }, [getFeederNames, showFeederSelection]);

  // Auto-select first feeder if available (only when feeder selection is enabled)
  React.useEffect(() => {
    if (showFeederSelection && feedersData && feedersData.length > 0 && !selectedFeeder) {
      setSelectedFeeder(feedersData[0].id);
    }
  }, [feedersData, selectedFeeder, showFeederSelection]);

  // Load consumer names when feeder is selected (only when consumer selection is enabled)
  React.useEffect(() => {
    if (showConsumerSelection && selectedFeeder) {
      const loadConsumerNames = async () => {
        try {
          const result = await getConsumerNames(selectedFeeder);
          const data = result.data || result;
          setConsumersData(Array.isArray(data) ? data : []);
          setSelectedConsumer("");
          setSelectedInverter("");
        } catch (error) {
          console.error("Failed to load consumer names:", error);
          setConsumersData([]);
        }
      };
      loadConsumerNames();
    } else if (!showConsumerSelection) {
      setConsumersData([]);
      setInvertersData([]);
    }
  }, [selectedFeeder, getConsumerNames, showConsumerSelection]);

  // Load inverter names when consumer is selected
  React.useEffect(() => {
    if (selectedConsumer) {
      const loadInverterNames = async () => {
        try {
          const result = await getConsumerInverters(selectedConsumer);
          const data = result.data || result;
          const inverters = Array.isArray(data) ? data : [];
          setInvertersData(inverters);
          
          // Auto-select first inverter if there's only one and no inverter is currently selected
          if (inverters.length === 1 && !selectedInverter) {
            setSelectedInverter(inverters[0].id);
          } else if (inverters.length > 1 && !selectedInverter) {
            // For multiple inverters, don't auto-select, let user choose
            setSelectedInverter("");
          }
          // If there's already a selected inverter, keep it (don't reset)
        } catch (error) {
          console.error("Failed to load inverter names:", error);
          setInvertersData([]);
        }
      };
      loadInverterNames();
    } else {
      setInvertersData([]);
      setSelectedInverter(""); // Clear inverter selection when no consumer
    }
  }, [selectedConsumer, getConsumerInverters]); // selectedInverter intentionally excluded to prevent infinite loops

  // Auto-select first inverter when inverters are loaded and consumer is set but no inverter is selected
  React.useEffect(() => {
    if (selectedConsumer && invertersData.length === 1 && !selectedInverter) {
      setSelectedInverter(invertersData[0].id);
    }
  }, [invertersData, selectedConsumer, selectedInverter]);

  const queryParams = useMemo(() => {
    if (selectedInverter) {
      return {
        entity_type: "inverter" as const,
        entity_id: selectedInverter,
        interval,
        unit,
        start_date: startDate,
        end_date: endDate,
      };
    } else if (selectedConsumer) {
      return {
        entity_type: "consumer" as const,
        entity_id: selectedConsumer,
        interval,
        unit,
        start_date: startDate,
        end_date: endDate,
      };
    } else if (showFeederSelection && selectedFeeder) {
      return {
        entity_type: "feeder" as const,
        entity_id: selectedFeeder,
        interval,
        unit,
        start_date: startDate,
        end_date: endDate,
      };
    }
    return undefined;
  }, [
    selectedFeeder,
    selectedConsumer,
    selectedInverter,
    interval,
    unit,
    startDate,
    endDate,
    showFeederSelection,
  ]);

  const { data: detailedData, isLoading } =
    useGetDashboardDetailedQuery(queryParams);

  const intervalChartData = useMemo(() => {
    if (!detailedData?.data?.data?.interval_data) return [];
    
    return detailedData.data.data.interval_data
      .filter((item: any) => item.timestamp && item.timestamp.trim() !== "")
      .map((item: any) => {
        try {
          const timestamp = new Date(item.timestamp);
          if (isNaN(timestamp.getTime())) {
            console.warn("Invalid timestamp:", item.timestamp);
            return null;
          }
          return {
            timestamp: timestamp.getTime(),
            date: format(timestamp, "MMM dd, HH:mm"),
            energy: parseFloat(item.energy || 0),
            actual_energy: parseFloat(item.actual_energy || 0),
          };
        } catch (error) {
          console.error("Error processing interval data:", error, item);
          return null;
        }
      })
      .filter(Boolean); // Remove null entries
  }, [detailedData]);

  const intervalChartColumns = useMemo(
    () => [
      { field: "date", headerName: "Timestamp", visible: true },
      { field: "energy", headerName: `Forecasted ${unit === "energy" ? "Energy (kWh)" : "Power (kW)"}`, visible: true },
      { field: "actual_energy", headerName: `Actual ${unit === "energy" ? "Energy (kWh)" : "Power (kW)"}`, visible: true },
    ],
    [unit]
  );

  const formatEnergy = (value: number) => {
    if (unit === "energy") {
      if (value >= 1000) return `${(value / 1000).toFixed(2)} MWh`;
      return `${value.toFixed(2)} kWh`;
    } else {
      if (value >= 1000) return `${(value / 1000).toFixed(2)} MW`;
      return `${value.toFixed(2)} kW`;
    }
  };

  const currentEntity = detailedData?.data?.data?.entity_info;
  const stats = detailedData?.data?.data?.stats;

  // Calculate date range validation
  const daysDifference = useMemo(() => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  }, [startDate, endDate]);

  const isDateRangeValid = daysDifference <= 15 && daysDifference >= 0;

  return (
    <div className="space-y-4">
      {/* Entity Selection */}
      <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700">
        <div className="p-4 sm:p-6 border-b border-neutral-200 dark:border-neutral-700">
          <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">
            Detailed View Filters
          </h3>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Select an entity and interval to view detailed data
          </p>
        </div>
        <div className="p-4 sm:p-6">
          <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 ${showFeederSelection && showConsumerSelection ? 'xl:grid-cols-7' : showFeederSelection || showConsumerSelection ? 'xl:grid-cols-6' : 'xl:grid-cols-5'}`}>
            {showFeederSelection && (
              <div className="sm:col-span-1">
                <label className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1 sm:mb-2">
                  Feeder
                </label>
                <select
                  value={selectedFeeder}
                  onChange={(e) => {
                    setSelectedFeeder(e.target.value);
                    setSelectedConsumer("");
                    setSelectedInverter("");
                  }}
                  className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Feeder</option>
                  {feedersData.map((feeder: any) => (
                    <option key={feeder.id} value={feeder.id}>
                      {feeder.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {showConsumerSelection && (
              <div className="sm:col-span-1">
                <label className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1 sm:mb-2">
                  Consumer
                </label>
                <select
                  value={selectedConsumer}
                  onChange={(e) => {
                    setSelectedConsumer(e.target.value);
                    setSelectedInverter("");
                  }}
                  disabled={showFeederSelection && !selectedFeeder}
                  className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">Select Consumer</option>
                  {consumersData.map((consumer: any) => (
                    <option key={consumer.id} value={consumer.id}>
                      {consumer.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="sm:col-span-1">
              <label className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1 sm:mb-2">
                Inverter
              </label>
              <select
                value={selectedInverter}
                onChange={(e) => setSelectedInverter(e.target.value)}
                disabled={!selectedConsumer}
                className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Select Inverter</option>
                {invertersData.map((inverter: any) => (
                  <option key={inverter.id} value={inverter.id}>
                    {inverter.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1 sm:mb-2">
                Interval
              </label>
              <select
                value={interval}
                onChange={(e) =>
                  setInterval(e.target.value as "15min" | "1hour" | "1day")
                }
                className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="15min">15 Min</option>
                <option value="1hour">1 Hour</option>
                <option value="1day">1 Day</option>
              </select>
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1 sm:mb-2">
                Unit
              </label>
              <select
                value={unit}
                onChange={(e) =>
                  setUnit(e.target.value as "power" | "energy")
                }
                className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="energy">Energy (kWh)</option>
                <option value="power">Power (kW)</option>
              </select>
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1 sm:mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1 sm:mb-2">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Date Range Validation */}
          {!isDateRangeValid && (
            <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
              <p className="text-xs sm:text-sm text-red-600 dark:text-red-400">
                {daysDifference > 15
                  ? "Date range cannot exceed 15 days"
                  : "Start date cannot be after end date"}
              </p>
            </div>
          )}

<div className="flex justify-between items-center flex-wrap">
          {/* Date Range Info */}
          <div className="mt-3 flex items-center gap-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
            <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
            <span>Date Range: {daysDifference+1} days</span>
            {daysDifference > 15 && (
              <span className="text-red-500">(Maximum 15 days allowed)</span>
            )}
          </div>

          {/* Filter Controls - only show when filters are enabled */}
          {showFilters && (
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={saveFilters}
                className="flex items-center justify-center w-8 h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                title="Save current filters"
              >
                <Save className="w-4 h-4" />
              </button>
              <button
                onClick={clearFilters}
                className="flex items-center justify-center w-8 h-8 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors"
                title="Clear all filters"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAutoSave(!autoSave)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    autoSave ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                  title="Toggle auto save"
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      autoSave ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Auto Save</span>
              </div>
            </div>
          )}
        </div>
      </div>
      </div>
      {/* Entity Header */}
      {currentEntity && (
        <div className="bg-white dark:bg-neutral-800 rounded-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700 flex items-center gap-3 sm:gap-4">
          <div className="p-2 sm:p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            {currentEntity.type === "feeder" && (
              <Building2 className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
            )}
            {currentEntity.type === "consumer" && (
              <Users className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
            )}
            {currentEntity.type === "inverter" && (
              <Cpu className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
            )}
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-white capitalize">
              {currentEntity.type}: {currentEntity.name}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
              Detailed performance analysis
            </p>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white dark:bg-neutral-800 rounded-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-white">
                Total {unit === "energy" ? "Energy" : "Power"}
              </h3>
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Zap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Forecasted:</span>
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {formatEnergy(stats.total_days_energy || 0)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Actual:</span>
                <span className="text-sm font-medium text-green-600 dark:text-green-400">
                  {formatEnergy(stats.total_days_actual_energy || 0)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-neutral-200 dark:border-neutral-600">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Difference:</span>
                <span className={`text-sm font-medium ${(stats.total_days_energy || 0) > (stats.total_days_actual_energy || 0) ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                  {formatEnergy(Math.abs((stats.total_days_energy || 0) - (stats.total_days_actual_energy || 0)))}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-800 rounded-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-white">
                Average Daily {unit === "energy" ? "Energy" : "Power"}
              </h3>
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Forecasted:</span>
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {formatEnergy(stats.average_daily_energy || 0)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Actual:</span>
                <span className="text-sm font-medium text-green-600 dark:text-green-400">
                  {formatEnergy(stats.actual_average_daily_energy || 0)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-neutral-200 dark:border-neutral-600">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Difference:</span>
                <span className={`text-sm font-medium ${(stats.average_daily_energy || 0) > (stats.actual_average_daily_energy || 0) ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                  {formatEnergy(Math.abs((stats.average_daily_energy || 0) - (stats.actual_average_daily_energy || 0)))}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-800 rounded-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-white">
                Best Day
              </h3>
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                <Activity className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Forecasted:</span>
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {stats.best_day && stats.best_day.date && stats.best_day.date.trim() !== ""
                    ? `${formatEnergy(stats.best_day.energy)}`
                    : "N/A"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Actual:</span>
                <span className="text-sm font-medium text-green-600 dark:text-green-400">
                  {stats.actual_best_day && stats.actual_best_day.date && stats.actual_best_day.date.trim() !== ""
                    ? `${formatEnergy(stats.actual_best_day.energy)}`
                    : "N/A"}
                </span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-neutral-200 dark:border-neutral-600">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Dates:</span>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 text-right">
                  {stats.best_day && stats.best_day.date && stats.best_day.date.trim() !== "" && (
                    <div>F: {format(new Date(stats.best_day.date), "MMM dd")}</div>
                  )}
                  {stats.actual_best_day && stats.actual_best_day.date && stats.actual_best_day.date.trim() !== "" && (
                    <div>A: {format(new Date(stats.actual_best_day.date), "MMM dd")}</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-800 rounded-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-white">
                Lowest Day
              </h3>
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                <BarChart3 className="w-4 h-4 text-red-600 dark:text-red-400" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Forecasted:</span>
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {stats.lowest_day && stats.lowest_day.date && stats.lowest_day.date.trim() !== ""
                    ? `${formatEnergy(stats.lowest_day.energy)}`
                    : "N/A"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Actual:</span>
                <span className="text-sm font-medium text-green-600 dark:text-green-400">
                  {stats.actual_lowest_day && stats.actual_lowest_day.date && stats.actual_lowest_day.date.trim() !== ""
                    ? `${formatEnergy(stats.actual_lowest_day.energy)}`
                    : "N/A"}
                </span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-neutral-200 dark:border-neutral-600">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">Dates:</span>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 text-right">
                  {stats.lowest_day && stats.lowest_day.date && stats.lowest_day.date.trim() !== "" && (
                    <div>F: {format(new Date(stats.lowest_day.date), "MMM dd")}</div>
                  )}
                  {stats.actual_lowest_day && stats.actual_lowest_day.date && stats.actual_lowest_day.date.trim() !== "" && (
                    <div>A: {format(new Date(stats.actual_lowest_day.date), "MMM dd")}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interval Data Chart */}
      <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700">
        <div className="py-2 px-4 md:p-4 border-b border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">
                Interval Data
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                {unit === "energy" ? "Energy" : "Power"} generation at {interval} intervals
              </p>
            </div>
          </div>
        </div>
        <div>
          {!queryParams || !isDateRangeValid ? (
            <div className="text-center py-8 sm:py-12">
              <BarChart3 className="w-8 h-8 sm:w-12 sm:h-12 text-neutral-400 mx-auto mb-3 sm:mb-4" />
              <h3 className="text-base sm:text-lg font-medium text-neutral-900 dark:text-white mb-2">
                Select an Entity
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                Choose a feeder, consumer, or inverter to view detailed interval
                data
              </p>
            </div>
          ) : (
            <CommonDataDisplay
              data={intervalChartData}
              columns={intervalChartColumns}
              loading={isLoading}
              height={500}
              showTabs={true}
              defaultView="chart"
              yAxisTitle={`${unit === "energy" ? "Energy (kWh)" : "Power (kW)"}`}
              instanceId="interval-chart"
              showChartTypeControls={true}
              allowedChartTypes={['area', 'line', 'bar']}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardDetailed;
