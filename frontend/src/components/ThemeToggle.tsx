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
          <h3 className="text-white font-medium mb-1">
            Theme Preference
          </h3>
          <p className="text-sm text-secondary">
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
      </div>
    </div>
  );
};
