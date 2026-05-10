import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useTheme } from '../contexts/ThemeContext';
export const ThemeToggle = () => {
    const { theme, isDark, setTheme, systemPreference } = useTheme();
    const themeOptions = [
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
    return (_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-gray-900 dark:text-white font-medium mb-1", children: "Theme Preference" }), _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: "Choose your preferred color scheme" })] }), _jsx("div", { className: "flex items-center gap-2", children: _jsx("span", { className: "text-2xl", role: "img", "aria-label": isDark ? 'dark mode' : 'light mode', children: isDark ? '🌙' : '☀️' }) })] }), _jsx("div", { className: "space-y-2", children: themeOptions.map((option) => (_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors", children: [_jsx("input", { type: "radio", name: "theme", value: option.value, checked: theme === option.value, onChange: () => setTheme(option.value), className: "w-4 h-4 text-blue-600 dark:text-blue-500 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 focus:ring-2" }), _jsxs("div", { className: "flex-1", children: [_jsx("div", { className: "text-gray-900 dark:text-white font-medium", children: option.label }), _jsx("div", { className: "text-sm text-gray-600 dark:text-gray-400", children: option.description })] })] }, option.value))) })] }));
};
