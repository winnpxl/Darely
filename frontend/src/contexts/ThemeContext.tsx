import React, { createContext, useContext, useEffect, useState } from 'react';
import { themeService, Theme } from '../services/themeService';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  setTheme: (theme: Theme) => void;
  systemPreference: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(themeService.getTheme());
  const [isDark, setIsDark] = useState(themeService.getIsDark());
  const [systemPreference, setSystemPreference] = useState(themeService.getSystemPreference());

  useEffect(() => {
    const handleThemeChange = (newIsDark: boolean) => {
      setIsDark(newIsDark);
    };

    // Listen for theme changes
    themeService.addListener(handleThemeChange);

    // Listen for system preference changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = () => {
      setSystemPreference(mediaQuery.matches);
    };
    
    mediaQuery.addEventListener('change', handleSystemChange);

    return () => {
      themeService.removeListener(handleThemeChange);
      mediaQuery.removeEventListener('change', handleSystemChange);
    };
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    themeService.setTheme(newTheme);
  };

  const value: ThemeContextType = {
    theme,
    isDark,
    setTheme,
    systemPreference,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};