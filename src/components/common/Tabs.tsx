/* eslint-disable jsx-a11y/role-supports-aria-props */
import React from 'react';

interface Tab {
  key: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  selected: string;
  onChange: (key: string) => void;
  className?: string;
  iconOnly?: boolean;
}

const Tabs: React.FC<TabsProps> = ({ tabs, selected, onChange, className = '', iconOnly = false }) => {
  return (
    <div className={`flex flex-nowrap border border-neutral-200 dark:border-neutral-700 rounded-lg items-center ${className}`}>
      {tabs.map(tab => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          aria-selected={selected === tab.key}
          className={`flex items-center justify-center gap-2 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
            ${selected === tab.key
              ? 'bg-primary-600 text-white shadow-md scale-105'
              : 'text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-700'}
            ${iconOnly ? 'w-8 h-8 p-0 md:w-9 md:h-9' : ''}
          `}
          style={{ minWidth: iconOnly ? 0 : undefined }}
        >
          {tab.icon && <span className="w-5 h-5 flex items-center justify-center">{tab.icon}</span>}
          {!iconOnly && tab.label}
        </button>
      ))}
    </div>
  );
};

export default Tabs; 