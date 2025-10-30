import React from 'react';
import { useParams } from 'react-router-dom';
import { Settings } from 'lucide-react';

const ConsumerSettings = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="p-6">
      <div className="bg-white dark:bg-neutral-800 rounded-xl shadow border border-neutral-200 dark:border-neutral-700 p-6">
        <div className="flex items-center mb-6">
          <Settings className="w-6 h-6 text-gray-500 mr-3" />
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Settings</h1>
        </div>
        <p className="text-neutral-600 dark:text-neutral-400 mb-4">
          Manage settings for consumer ID: {id}
        </p>
        <div className="bg-neutral-50 dark:bg-neutral-700 rounded-lg p-4">
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Settings functionality will be implemented here. This will include:
          </p>
          <ul className="list-disc list-inside mt-2 text-sm text-neutral-600 dark:text-neutral-400 space-y-1">
            <li>Consumer profile settings</li>
            <li>Notification preferences</li>
            <li>Data display preferences</li>
            <li>Export settings</li>
            <li>Account management</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ConsumerSettings; 