import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

export const ThemeToggle: React.FC = () => {
  const { isDark, systemPreference } = useTheme();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
<<<<<<< HEAD
          <h3 className="text-white font-medium mb-1">
            Theme Preference
          </h3>
          <p className="text-sm text-secondary">
            Choose your preferred color scheme
=======
          <h3 className="text-gray-900 dark:text-white font-medium mb-1">
            Theme
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Follows your device setting automatically
>>>>>>> 1f643784341f0f460605ad87753dad965a80b6cb
          </p>
        </div>
        <span className="text-sm text-gray-600 dark:text-gray-400" aria-label={isDark ? 'dark mode' : 'light mode'}>
          {isDark ? 'Dark' : 'Light'}
        </span>
      </div>

<<<<<<< HEAD
      <div className="space-y-2">
        {themeOptions.map((option) => (
          <label
            key={option.value}
            className="flex items-center gap-3 p-3 rounded-lg border border-[#1a1a1a] bg-[#141414] cursor-pointer transition-colors"
          >
            <input
              type="radio"
              name="theme"
              value={option.value}
              checked={theme === option.value}
              onChange={() => setTheme(option.value)}
              className="w-4 h-4 border-[#606060]"
            />
            <div className="flex-1">
              <div className="text-white font-medium">
                {option.label}
              </div>
              <div className="text-sm text-secondary">
                {option.description}
              </div>
            </div>
          </label>
        ))}
=======
      <div className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
        <div className="text-gray-900 dark:text-white font-medium">
          System
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Currently {systemPreference ? 'dark' : 'light'}
        </div>
>>>>>>> 1f643784341f0f460605ad87753dad965a80b6cb
      </div>
    </div>
  );
};
