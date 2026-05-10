import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

export const ThemeToggle: React.FC = () => {
  const { isDark, systemPreference } = useTheme();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-gray-900 dark:text-white font-medium mb-1">
            Theme
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Follows your device setting automatically
          </p>
        </div>
        <span className="text-sm text-gray-600 dark:text-gray-400" aria-label={isDark ? 'dark mode' : 'light mode'}>
          {isDark ? 'Dark' : 'Light'}
        </span>
      </div>

      <div className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
        <div className="text-gray-900 dark:text-white font-medium">
          System
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Currently {systemPreference ? 'dark' : 'light'}
        </div>
      </div>
    </div>
  );
};
