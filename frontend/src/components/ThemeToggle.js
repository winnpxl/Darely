import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useTheme } from '../contexts/ThemeContext';
export const ThemeToggle = () => {
    const { isDark, systemPreference } = useTheme();
    return (_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-gray-900 dark:text-white font-medium mb-1", children: "Theme" }), _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: "Follows your device setting automatically" })] }), _jsx("span", { className: "text-sm text-gray-600 dark:text-gray-400", "aria-label": isDark ? 'dark mode' : 'light mode', children: isDark ? 'Dark' : 'Light' })] }), _jsxs("div", { className: "p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50", children: [_jsx("div", { className: "text-gray-900 dark:text-white font-medium", children: "System" }), _jsxs("div", { className: "text-sm text-gray-600 dark:text-gray-400", children: ["Currently ", systemPreference ? 'dark' : 'light'] })] })] }));
};
