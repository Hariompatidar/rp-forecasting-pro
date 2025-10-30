import React, { useState, useCallback } from 'react';
import DashboardOverview from './dashboard/components/DashboardOverview';
import DashboardDetailed from './dashboard/components/DashboardDetailed';
import DashboardAnalytics from './dashboard/components/DashboardAnalytics';
import { BarChart3, TrendingUp, Settings } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const handleTabChange = useCallback((value: string) => {
    setActiveTab(value);
  }, []);

  const tabs = [
    { key: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'detailed', label: 'Detailed', icon: <Settings className="w-4 h-4" /> },
    { key: 'analytics', label: 'Analytics', icon: <TrendingUp className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-dvh bg-neutral-50 dark:bg-neutral-900">
      {/* Header */}
      <div className="bg-white dark:bg-neutral-800 border-b border-neutral-200 dark:border-neutral-700">
        <div className="px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex max-md:flex-col gap-2 justify-between">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white">Dashboard</h1>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                Monitor and analyze solar power generation data
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* Tabs moved to header */}
              <div className="flex flex-nowrap border border-neutral-200 dark:border-neutral-700 rounded-lg items-center">
                {tabs.map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => handleTabChange(tab.key)}
                    className={`flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                      ${activeTab === tab.key
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-700'}
                    `}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 sm:p-6">
        {/* Tab Content */}
        <div>
          {activeTab === 'overview' && <DashboardOverview />}
          {activeTab === 'detailed' && <DashboardDetailed />}
          {activeTab === 'analytics' && <DashboardAnalytics />}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;