import React, { useMemo } from 'react';
import { useGetDashboardAnalyticsQuery } from '../../../service/operations/dashboardAPI';
import CommonDataDisplay from '../../../components/core/table/CommonDataDisplay';
import { format } from 'date-fns';

const DashboardAnalytics: React.FC = () => {
  const { data: analyticsData, isLoading, error } = useGetDashboardAnalyticsQuery();

  // Prepare last week trends data
  const lastWeekTrendsData = useMemo(() => {
    if (!analyticsData?.data?.data?.last_week_trend) return [];
    
    return analyticsData.data.data.last_week_trend
      .filter((day: any) => day.date && day.date.trim() !== '')
      .map((day: any) => {
        try {
          const date = new Date(day.date);
          if (isNaN(date.getTime())) {
            console.warn('Invalid date in last week trend:', day.date);
            return null;
          }
          const localDate = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
          
          return {
            timestamp: localDate.getTime(),
            date: format(localDate, 'MMM dd'),
            energy: parseFloat(day.energy || 0)
          };
        } catch (error) {
          console.error('Error processing last week trend data:', error, day);
          return null;
        }
      })
      .filter(Boolean); // Remove null entries
  }, [analyticsData]);

  // Prepare current week trends data
  const currentWeekTrendsData = useMemo(() => {
    if (!analyticsData?.data?.data?.current_week_trend) return [];
    
    return analyticsData.data.data.current_week_trend
      .filter((day: any) => day.date && day.date.trim() !== '')
      .map((day: any) => {
        try {
          const date = new Date(day.date);
          if (isNaN(date.getTime())) {
            console.warn('Invalid date in current week trend:', day.date);
            return null;
          }
          const localDate = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
          
          return {
            timestamp: localDate.getTime(),
            date: format(localDate, 'MMM dd'),
            energy: parseFloat(day.energy || 0)
          };
        } catch (error) {
          console.error('Error processing current week trend data:', error, day);
          return null;
        }
      })
      .filter(Boolean); // Remove null entries
  }, [analyticsData]);

  // Prepare all consumers data
  const allConsumersData = useMemo(() => {
    if (!analyticsData?.data?.data?.all_consumers) return [];
    
    return analyticsData.data.data.all_consumers.map((consumer: any, index: number) => ({
      timestamp: new Date().getTime() + (index * 24 * 60 * 60 * 1000),
      name: consumer.entity_name,
      entity_name: consumer.entity_name,
      energy: parseFloat(consumer.energy || 0)
    }));
  }, [analyticsData]);

  // Prepare all feeders data
  const allFeedersData = useMemo(() => {
    if (!analyticsData?.data?.data?.all_feeders) return [];
    
    return analyticsData.data.data.all_feeders.map((feeder: any, index: number) => ({
      timestamp: new Date().getTime() + (index * 24 * 60 * 60 * 1000),
      name: feeder.entity_name,
      entity_name: feeder.entity_name,
      energy: parseFloat(feeder.energy || 0)
    }));
  }, [analyticsData]);

  // Prepare capacity by feeders data
  const capacityByFeedersData = useMemo(() => {
    if (!analyticsData?.data?.data?.capacity_by_feeders) return [];
    
    return analyticsData.data.data.capacity_by_feeders.map((feeder: any, index: number) => ({
      timestamp: new Date().getTime() + (index * 24 * 60 * 60 * 1000),
      name: feeder.feeder_name,
      entity_name: feeder.feeder_name,
      capacity: parseFloat(feeder.capacity || 0)
    }));
  }, [analyticsData]);

  // Prepare capacity by consumers data
  const capacityByConsumersData = useMemo(() => {
    if (!analyticsData?.data?.data?.capacity_by_consumers) return [];
    
    return analyticsData.data.data.capacity_by_consumers.map((consumer: any, index: number) => ({
      timestamp: new Date().getTime() + (index * 24 * 60 * 60 * 1000),
      name: consumer.consumer_name,
      entity_name: consumer.consumer_name,
      capacity: parseFloat(consumer.capacity || 0)
    }));
  }, [analyticsData]);

  // Chart columns configuration
  const trendsChartColumns = useMemo(() => [
    { field: 'date', headerName: 'Date', visible: true },
    { field: 'energy', headerName: 'Energy (kWh)', visible: true }
  ], []);

  const categoricalChartColumns = useMemo(() => [
    { field: 'name', headerName: 'Name', visible: true },
    { field: 'energy', headerName: 'Energy (kWh)', visible: true }
  ], []);

  const capacityChartColumns = useMemo(() => [
    { field: 'name', headerName: 'Name', visible: true },
    { field: 'capacity', headerName: 'Capacity (kW)', visible: true }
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
        <p className="text-red-500">Error loading analytics data</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Trends Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Last Week Trend */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700">
          <div className="py-2 px-4 md:p-4 border-b border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">Last 7 Days Trend</h3>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                  Energy generation trend for the last 7 days
                </p>
              </div>
            </div>
          </div>
   
            <CommonDataDisplay
              data={lastWeekTrendsData}
              columns={trendsChartColumns}
              loading={isLoading}
              height={400}
              showTabs={true}
              defaultView="chart"
              yAxisTitle="Energy (kWh)"
              instanceId="last-week-trend-chart"
              showChartTypeControls={true}
              allowedChartTypes={['area', 'line', 'bar', 'pie']}
            />
    
        </div>

        {/* Current Week Trend */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700">
          <div className="py-2 px-4 md:p-4 border-b border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">Current 7 Days Trend</h3>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                  Predicted energy generation for the current 7 days
                </p>
              </div>
            </div>
          </div>
  
            <CommonDataDisplay
              data={currentWeekTrendsData}
              columns={trendsChartColumns}
              loading={isLoading}
              height={400}
              showTabs={true}
              defaultView="chart"
              yAxisTitle="Energy (kWh)"
              instanceId="current-week-trend-chart"
              showChartTypeControls={true}
              allowedChartTypes={['area', 'line', 'bar', 'pie']}
            />
    
        </div>
      </div>

      {/* Top Feeders */}
      <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700">
        <div className="py-2 px-4 md:p-4 border-b border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">All Feeders</h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                All feeders energy generation for next 7 days
              </p>
            </div>
          </div>
        </div>
          <CommonDataDisplay
            data={allFeedersData}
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
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">All Consumers</h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                All consumers energy generation for next 7 days
              </p>
            </div>
          </div>
        </div>
          <CommonDataDisplay
            data={allConsumersData}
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

      {/* Capacity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Capacity by Feeders */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700">
          <div className="py-2 px-4 md:p-4 border-b border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">Capacity by Feeders</h3>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                  Total DC capacity distribution by feeders
                </p>
              </div>
            </div>
          </div>
 
            <CommonDataDisplay
              data={capacityByFeedersData}
              columns={capacityChartColumns}
              loading={isLoading}
              height={400}
              showTabs={true}
              defaultView="chart"
              yAxisTitle="Capacity (kW)"
              instanceId="capacity-feeders-chart"
              showChartTypeControls={true}
              // forceChartType="pie"
              allowedChartTypes={['bar','pie']}
            />
    
        </div>

        {/* Capacity by Consumers */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700">
          <div className="py-2 px-4 md:p-4 border-b border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">Capacity by Consumers</h3>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                  Total DC capacity distribution by consumers
                </p>
              </div>
            </div>
          </div>
 
            <CommonDataDisplay
              data={capacityByConsumersData}
              columns={capacityChartColumns}
              loading={isLoading}
              height={400}
              showTabs={true}
              defaultView="chart"
              yAxisTitle="Capacity (kW)"
              instanceId="capacity-consumers-chart"
              showChartTypeControls={true}
              // forceChartType="pie"
              allowedChartTypes={['bar','pie']}
            />
  
        </div>
      </div>
    </div>
  );
};

export default DashboardAnalytics;
