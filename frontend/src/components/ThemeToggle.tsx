import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import type { Theme } from '../services/themeService';

export const ThemeToggle: React.FC = () => {
  const { theme, isDark, setTheme, systemPreference } = useTheme();

  const themeOptions: { value: Theme; label: string; description: string }[] = [
    {
      value: 'light',
      label: 'Light',
      description: 'Always use light theme'
    },
    {
      value: 'dark',
      label: 'Dark',
      description: 'Always use dark theme'
    },
    {
      value: 'system',
      label: 'System',
      description: `Follow system preference (currently ${systemPreference ? 'dark' : 'light'})`
    }
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-gray-900 dark:text-white font-medium mb-1">
            Theme Preference
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Choose your preferred color scheme
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-2xl" role="img" aria-label={isDark ? 'dark mode' : 'light mode'}>
            {isDark ? '🌙' : '☀️'}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {themeOptions.map((option) => (
          <label
            key={option.value}
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
          >
            <input
              type="radio"
              name="theme"
              value={option.value}
              checked={theme === option.value}
              onChange={() => setTheme(option.value)}
              className="w-4 h-4 text-blue-600 dark:text-blue-500 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 focus:ring-2"
            />
            <div className="flex-1">
              <div className="text-gray-900 dark:text-white font-medium">
                {option.label}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {option.description}
              </div>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
};