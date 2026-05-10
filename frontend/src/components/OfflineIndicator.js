import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useNetworkStatus } from '../hooks/useNetworkStatus';
export const OfflineIndicator = ({ className = '', showWhenConnecting = true }) => {
    const { isOnline, isConnecting, statusMessage } = useNetworkStatus();
    const { isOnline, isConnecting } = useNetworkStatus();
    if (isOnline && !isConnecting) {
        return null;
    }
    if (isConnecting && !showWhenConnecting) {
        return null;
    }
    return (_jsx("div", { className: `flex items-center gap-2 ${className}`, children: isConnecting ? (_jsxs(_Fragment, { children: [_jsx("div", { className: "animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600 dark:border-yellow-400" }), _jsx("span", { className: "text-sm font-medium text-yellow-700 dark:text-yellow-300", children: "Connecting..." })] })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "h-2 w-2 rounded-full bg-red-500 animate-pulse" }), _jsx("span", { className: "text-sm font-medium text-red-700 dark:text-red-300", children: "Offline" })] })) }));
};
export const OfflineToast = ({ onRetry }) => {
    const { isOnline, statusMessage } = useNetworkStatus();
    if (isOnline) {
        return null;
    }
    return (_jsx("div", { className: "fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md", children: _jsx("div", { className: "bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4 shadow-lg", children: _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("div", { className: "flex-shrink-0", children: _jsx("div", { className: "h-3 w-3 rounded-full bg-red-500 animate-pulse" }) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("p", { className: "text-sm font-medium text-red-800 dark:text-red-200", children: "No Internet Connection" }), _jsx("p", { className: "text-sm text-red-600 dark:text-red-300 mt-1", children: statusMessage })] }), onRetry && (_jsx("button", { onClick: onRetry, className: "flex-shrink-0 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 transition-colors", children: "Retry" }))] }) }) }));
};
