import React, { useState } from 'react';
import { Outlet, useLocation, Link, useParams } from 'react-router-dom';
import { Menu, X, User, Upload, Settings, TrendingUp, Database } from 'lucide-react';

type TabType = 'overview' | 'data' | 'charts' | 'forecasting' | 'upload' | 'settings';

const ConsumerLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { id } = useParams<{ id: string }>();

  // Navigation items with proper routes
  const navItems = [
    { id: 'overview', label: 'Overview', icon: User, color: 'text-blue-500', path: `/consumer/${id}` },
    { id: 'data', label: 'Consumer Data', icon: Database, color: 'text-green-500', path: `/consumer/${id}/consumer-data-and-charts` },
    { id: 'forecasting', label: 'Forecast', icon: TrendingUp, color: 'text-orange-500', path: `/consumer/${id}/consumer-forecasting` },
    { id: 'upload', label: 'Upload Data', icon: Upload, color: 'text-indigo-500', path: `/consumer/${id}/consumer-upload` },
    { id: 'settings', label: 'Settings', icon: Settings, color: 'text-gray-500', path: `/consumer/${id}/consumer-settings` },
  ];

  // Get current active tab based on location
  const getActiveTab = (): TabType => {
    const path = location.pathname;
    if (path.includes('/consumer-data-and-charts')) return 'data';
    if (path.includes('/consumer-forecasting')) return 'forecasting';
    if (path.includes('/consumer-upload')) return 'upload';
    if (path.includes('/consumer-settings')) return 'settings';
    return 'overview';
  };

  const activeTab = getActiveTab();

  return (
    <div className="h-dvh bg-neutral-100 dark:bg-neutral-900 flex relative">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-10 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed h-dvh md:relative inset-y-0 left-0 z-50 md:z-20 bg-white dark:bg-neutral-800 border-r border-neutral-200 dark:border-neutral-700 transition-all duration-300 ${
        sidebarOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full md:translate-x-0 md:w-16'
      }`}>
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center justify-between">
            <h2 className={`text-lg font-semibold text-neutral-900 dark:text-white ${sidebarOpen ? 'block' : 'hidden md:hidden'}`}>
              Consumer Details
            </h2>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors hidden md:block"
              >
                <Menu className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
              </button>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors md:hidden"
              >
                <X className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <Link
                key={item.id}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`w-full flex items-center px-3 py-3 rounded-lg mb-1 transition-all duration-200 ${
                  isActive
                    ? 'bg-neutral-100 dark:bg-neutral-700 text-neutral-900 dark:text-white'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-700'
                }`}
                title={!sidebarOpen ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 ${sidebarOpen ? 'mr-3' : 'mx-auto'} ${item.color}`} />
                <span className={`font-medium ${sidebarOpen ? 'block' : 'hidden md:hidden'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        {/* Mobile Menu Button */}
        <div className="md:hidden absolute top-7 left-4">
          <button
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-6 h-6 text-neutral-600 dark:text-neutral-400" />
          </button>
        </div>
        
        <Outlet />
      </div>
    </div>
  );
};

export default ConsumerLayout; 