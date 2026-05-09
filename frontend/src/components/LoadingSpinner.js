import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const LoadingSpinner = ({ mode = 'chill', size = 'md', message, className = '' }) => {
    // Mode-aware colors
    const modeColors = {
        chill: 'border-chill-primary dark:border-chill-secondary',
        chaos: 'border-chaos-primary dark:border-chaos-secondary',
        wholesome: 'border-wholesome-primary dark:border-wholesome-secondary'
    };
    // Size variants
    const sizeClasses = {
        sm: 'h-4 w-4 border-2',
        md: 'h-8 w-8 border-2',
        lg: 'h-12 w-12 border-3',
        large: 'h-16 w-16 border-4'
    };
    // Mode-aware loading messages
    const defaultMessages = {
        chill: 'Taking it easy...',
        chaos: 'LOADING! LOADING!',
        wholesome: 'Just a moment, friend...'
    };
    const displayMessage = message !== undefined ? message : defaultMessages[mode];
    return (_jsxs("div", { className: `flex flex-col items-center justify-center gap-3 ${className}`, children: [_jsx("div", { className: `animate-spin rounded-full border-t-transparent ${sizeClasses[size]} ${modeColors[mode]}`, role: "status", "aria-label": "Loading", children: _jsx("span", { className: "sr-only", children: "Loading..." }) }), displayMessage && (_jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400 animate-pulse", children: displayMessage }))] }));
};
