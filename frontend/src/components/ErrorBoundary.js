import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Component } from 'react';
import { errorService } from '../services/errorService';
export class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.handleRetry = () => {
            this.setState({ hasError: false, error: null });
        };
        this.state = { hasError: false, error: null };
    }
    static getDerivedStateFromError(error) {
        const appError = errorService.createError(error, {
            component: 'ErrorBoundary'
        });
        return {
            hasError: true,
            error: appError
        };
    }
    componentDidCatch(error, errorInfo) {
        const appError = errorService.createError(error, {
            component: errorInfo.componentStack?.split('\n')[1]?.trim()
        });
        errorService.logError(appError);
        this.props.onError?.(appError);
    }
    render() {
        if (this.state.hasError && this.state.error) {
            if (this.props.fallback) {
                return this.props.fallback(this.state.error, this.handleRetry);
            }
            return _jsx(DefaultErrorFallback, { error: this.state.error, onRetry: this.handleRetry });
        }
        return this.props.children;
    }
}
const DefaultErrorFallback = ({ error, onRetry }) => {
    const mode = getCurrentMode();
    const getEmoji = () => {
        switch (mode) {
            case 'chaos': return '💥';
            case 'wholesome': return '🌈';
            default: return '😕';
        }
    };
    const getTitle = () => {
        switch (mode) {
            case 'chaos': return 'Chaos Overload!';
            case 'wholesome': return 'Oops, Something Happened!';
            default: return 'Something Went Wrong';
        }
    };
    return (_jsx("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4", children: _jsxs("div", { className: "text-center max-w-md", children: [_jsx("div", { className: "text-6xl mb-6 animate-bounce", children: getEmoji() }), _jsx("h1", { className: "text-2xl font-bold text-gray-900 dark:text-white mb-4", children: getTitle() }), _jsx("p", { className: "text-gray-600 dark:text-gray-300 mb-6", children: error.userMessage }), _jsxs("div", { className: "flex flex-col gap-3", children: [_jsx("button", { onClick: onRetry, className: "min-h-[44px] px-6 py-3 rounded-lg bg-blue-600 dark:bg-blue-500 text-white font-medium hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors", children: errorService.getRetryButtonText(error) }), _jsx("button", { onClick: () => window.location.reload(), className: "min-h-[44px] px-6 py-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors", children: "Refresh Page" })] }), process.env.NODE_ENV === 'development' && (_jsxs("details", { className: "mt-6 text-left", children: [_jsx("summary", { className: "cursor-pointer text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200", children: "Error Details (Dev)" }), _jsx("pre", { className: "mt-2 p-3 bg-gray-100 dark:bg-gray-800 rounded text-xs overflow-auto", children: JSON.stringify(error, null, 2) })] }))] }) }));
};
// Helper function to get current mode
function getCurrentMode() {
    try {
        const authStore = localStorage.getItem('auth-store');
        if (authStore) {
            const parsed = JSON.parse(authStore);
            return parsed.state?.user?.currentMode || 'chill';
        }
    }
    catch {
        // Fallback to chill mode
    }
    return 'chill';
}
