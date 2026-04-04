import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useState } from 'react';
import { themeService } from '../services/themeService';
const ThemeContext = createContext(undefined);
export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
export const ThemeProvider = ({ children }) => {
    const [theme, setThemeState] = useState(themeService.getTheme());
    const [isDark, setIsDark] = useState(themeService.getIsDark());
    const [systemPreference, setSystemPreference] = useState(themeService.getSystemPreference());
    useEffect(() => {
        const handleThemeChange = (newIsDark) => {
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
    const setTheme = (newTheme) => {
        setThemeState(newTheme);
        themeService.setTheme(newTheme);
    };
    const value = {
        theme,
        isDark,
        setTheme,
        systemPreference,
    };
    return (_jsx(ThemeContext.Provider, { value: value, children: children }));
};
