import React, { useMemo } from 'react';
import { useGetDashboardSummaryQuery } from '../../../service/operations/dashboardAPI';
import CommonDataDisplay from '../../../components/core/table/CommonDataDisplay';
import { format } from 'date-fns';
import { 
  Zap, 
  Users, 
  Building2, 
  Cpu,
  TrendingUp,
  Activity
} from 'lucide-react';

const DashboardOverview: React.FC = () => {
  // Fetch dashboard summary data
  const { data: summaryData, isLoading, error } = useGetDashboardSummaryQuery();

  // Format energy value with auto unit conversion
  const formatEnergy = (value: number) => {
    if (value >= 1000) {
      return `${(value / 1000).toFixed(2)} MWh`;
    }
    return `${value.toFixed(2)} kWh`;
  };

  // Prepare forecast chart data
  const forecastChartData = useMemo(() => {
    if (!summaryData?.data?.data?.next_7_days_forecast) return [];
    
    return summaryData.data.data.next_7_days_forecast
      .filter((day: any) => day.date && day.date.trim() !== '')
      .map((day: any) => {
        try {
          const date = new Date(day.date);
          if (isNaN(date.getTime())) {
            console.warn('Invalid date in forecast data:', day.date);
            return null;
          }
          const localDate = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
          
          return {
            timestamp: localDate.getTime(),
            date: format(localDate, 'MMM dd'),
            energy: parseFloat(day.energy || 0)
          };
        } catch (error) {
          console.error('Error processing forecast data:', error, day);
          return null;
        }
      })
      .filter(Boolean); // Remove null entries
  }, [summaryData]);

  // Prepare top feeders chart data
  const topFeedersChartData = useMemo(() => {
    if (!summaryData?.data?.data?.top_feeders) return [];
    
    return summaryData.data.data.top_feeders.map((feeder: any, index: number) => ({
      timestamp: new Date().getTime() + (index * 24 * 60 * 60 * 1000),
      name: feeder.entity_name,
      entity_name: feeder.entity_name,
      energy: parseFloat(feeder.energy || 0)
    }));
  }, [summaryData]);

  // Prepare top consumers chart data
  const topConsumersChartData = useMemo(() => {
    if (!summaryData?.data?.data?.top_consumers) return [];
    
    return summaryData.data.data.top_consumers.map((consumer: any, index: number) => ({
      timestamp: new Date().getTime() + (index * 24 * 60 * 60 * 1000),
      name: consumer.entity_name,
      entity_name: consumer.entity_name,
      energy: parseFloat(consumer.energy || 0)
    }));
  }, [summaryData]);

  // Chart columns configuration
  const forecastChartColumns = useMemo(() => [
    { field: 'date', headerName: 'Date', visible: true },
    { field: 'energy', headerName: 'Energy (kWh)', visible: true }
  ], []);

  const categoricalChartColumns = useMemo(() => [
    { field: 'name', headerName: 'Name', visible: true },
    { field: 'energy', headerName: 'Energy (kWh)', visible: true }
  ], []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Error loading dashboard data</p>
      </div>
    );
  }

  const data = summaryData?.data?.data;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-neutral-800 rounded-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-neutral-600 dark:text-neutral-400">Next 7 Days Total Generation</p>
              <p className="text-lg sm:text-2xl font-bold text-neutral-900 dark:text-white mt-1">
                {formatEnergy(data?.total_7_days_generation || 0)}
              </p>
            </div>
            <div className="p-2 sm:p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Zap className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          {/* <div className="flex items-center mt-3 sm:mt-4 text-xs sm:text-sm">
            <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 mr-1" />
            <span className="text-green-600 dark:text-green-400">+12.5%</span>
            <span className="text-neutral-500 dark:text-neutral-400 ml-1">vs last week</span>
          </div> */}
        </div>

        <div className="bg-white dark:bg-neutral-800 rounded-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-neutral-600 dark:text-neutral-400">Total Feeders</p>
              <p className="text-lg sm:text-2xl font-bold text-neutral-900 dark:text-white mt-1">
                {data?.total_feeders || 0}
              </p>
            </div>
            <div className="p-2 sm:p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <Building2 className="w-4 h-4 sm:w-6 sm:h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
          {/* <div className="flex items-center mt-3 sm:mt-4 text-xs sm:text-sm">
            <Activity className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500 mr-1" />
            <span className="text-blue-600 dark:text-blue-400">Active</span>
          </div> */}
        </div>

        <div className="bg-white dark:bg-neutral-800 rounded-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-neutral-600 dark:text-neutral-400">Total Consumers With Inverters</p>
              <p className="text-lg sm:text-2xl font-bold text-neutral-900 dark:text-white mt-1">
                {data?.total_consumers || 0}
              </p>
            </div>
            <div className="p-2 sm:p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <Users className="w-4 h-4 sm:w-6 sm:h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          {/* <div className="flex items-center mt-3 sm:mt-4 text-xs sm:text-sm">
            <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 mr-1" />
            <span className="text-green-600 dark:text-green-400">+2</span>
            <span className="text-neutral-500 dark:text-neutral-400 ml-1">this month</span>
          </div> */}
        </div>

        <div className="bg-white dark:bg-neutral-800 rounded-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-neutral-600 dark:text-neutral-400">Total Inverters</p>
              <p className="text-lg sm:text-2xl font-bold text-neutral-900 dark:text-white mt-1">
                {data?.total_inverters || 0}
              </p>
            </div>
            <div className="p-2 sm:p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <Cpu className="w-4 h-4 sm:w-6 sm:h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
          {/* <div className="flex items-center mt-3 sm:mt-4 text-xs sm:text-sm">
            <Activity className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 mr-1" />
            <span className="text-green-600 dark:text-green-400">All Operational</span>
          </div> */}
        </div>
      </div>

      {/* Next 7 Days Forecast Chart */}
      <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700">
        <div className="py-2 px-4 md:p-4 border-b border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">Next 7 Days Forecast</h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                Predicted energy generation for the upcoming week
              </p>
            </div>
          </div>
        </div>
        <div>
          <CommonDataDisplay
            data={forecastChartData}
            columns={forecastChartColumns}
            loading={isLoading}
            height={400}
            showTabs={true}
            defaultView="chart"
            yAxisTitle="Energy (kWh)"
            instanceId="forecast-chart"
            showChartTypeControls={true}
            allowedChartTypes={['area', 'line', 'bar', 'pie']}
          />
        </div>
      </div>

      {/* Top Performers Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Top Feeders */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700">
          <div className="py-2 px-4 md:p-4 border-b border-neutral-200 dark:border-neutral-700">
            <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">Top 10 Feeders</h3>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
              Highest energy generation by feeders for next 7 days
            </p>
          </div>
   
            <CommonDataDisplay
              data={topFeedersChartData}
              columns={categoricalChartColumns}
              loading={isLoading}
              height={400}
              showTabs={true}
              defaultView="chart"
              yAxisTitle="Energy (kWh)"
              instanceId="top-feeders-chart"
              showChartTypeControls={true}
              allowedChartTypes={['bar', 'pie']}
            />
 
        </div>

        {/* Top Consumers */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700">
          <div className="py-2 px-4 md:p-4 border-b border-neutral-200 dark:border-neutral-700">
            <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">Top 10 Consumers</h3>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
              Highest energy generation by consumers for next 7 days
            </p>
          </div>
    
            <CommonDataDisplay
              data={topConsumersChartData}
              columns={categoricalChartColumns}
              loading={isLoading}
              height={400}
              showTabs={true}
              defaultView="chart"
              yAxisTitle="Energy (kWh)"
              instanceId="top-consumers-chart"
              showChartTypeControls={true}
              allowedChartTypes={['bar', 'pie']}
            />

        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
