import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { dareService } from '../services/dareService';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';
export const ProfileScreen = () => {
    const { user } = useAuthStore();
    const [history, setHistory] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);
    const [offset, setOffset] = useState(0);
    const limit = 10;
    useEffect(() => {
        document.title = 'Darely | Profile';
        loadHistory();
    }, []);
    const loadHistory = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await dareService.getDareHistory(limit, 0);
            setHistory(response.history);
            setTotal(response.total);
            setOffset(limit);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load history');
        }
        finally {
            setLoading(false);
        }
    };
    const loadMore = async () => {
        try {
            setLoadingMore(true);
            setError(null);
            const response = await dareService.getDareHistory(limit, offset);
            setHistory([...history, ...response.history]);
            setOffset(offset + limit);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load more');
        }
        finally {
            setLoadingMore(false);
        }
    };
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };
    const getModeEmoji = (mode) => {
        switch (mode) {
            case 'chill': return '😌';
            case 'chaos': return '🔥';
            case 'wholesome': return '💛';
            default: return '✨';
        }
    };
    if (loading) {
        return (_jsx("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center", children: _jsx(LoadingSpinner, {}) }));
    }
    return (_jsxs("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-900", children: [_jsx("div", { className: "bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700", children: _jsx("div", { className: "max-w-4xl mx-auto px-4 py-4 flex items-center justify-between", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Link, { to: "/", className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors", "aria-label": "Back to home", children: _jsx("span", { className: "text-2xl", children: "\u2190" }) }), _jsx("h1", { className: "text-xl font-bold text-gray-900 dark:text-white", children: "Profile" })] }) }) }), _jsxs("div", { className: "max-w-4xl mx-auto px-4 py-8", children: [_jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6", children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center", children: "Your Stats" }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-6", children: [_jsxs("div", { className: "text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl", children: [_jsx("div", { className: "text-4xl mb-2", children: "\uD83D\uDD25" }), _jsx("div", { className: "text-3xl font-bold text-orange-600 dark:text-orange-400 mb-1", children: user?.currentStreak || 0 }), _jsx("div", { className: "text-sm text-gray-600 dark:text-gray-400", children: "Current Streak" })] }), _jsxs("div", { className: "text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl", children: [_jsx("div", { className: "text-4xl mb-2", children: "\u2B50" }), _jsx("div", { className: "text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1", children: user?.longestStreak || 0 }), _jsx("div", { className: "text-sm text-gray-600 dark:text-gray-400", children: "Longest Streak" })] }), _jsxs("div", { className: "text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl", children: [_jsx("div", { className: "text-4xl mb-2", children: "\u2713" }), _jsx("div", { className: "text-3xl font-bold text-green-600 dark:text-green-400 mb-1", children: user?.totalCompletions || 0 }), _jsx("div", { className: "text-sm text-gray-600 dark:text-gray-400", children: "Total Completions" })] })] })] }), _jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6", children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900 dark:text-white mb-6", children: "Dare History" }), error && (_jsx(ErrorMessage, { message: error, onRetry: offset === limit ? loadHistory : loadMore })), history.length === 0 ? (_jsxs("div", { className: "text-center py-12", children: [_jsx("div", { className: "text-6xl mb-4", children: "\uD83D\uDCDD" }), _jsx("p", { className: "text-gray-600 dark:text-gray-400 text-lg", children: "No completed dares yet" }), _jsx("p", { className: "text-gray-500 dark:text-gray-500 text-sm mt-2", children: "Complete your first dare to see it here!" })] })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "space-y-4", children: history.map((item) => (_jsx("div", { className: "border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors", children: _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("div", { className: "text-2xl flex-shrink-0", children: getModeEmoji(item.mode) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("p", { className: "text-gray-900 dark:text-white font-medium mb-1", children: item.dareText }), _jsxs("div", { className: "flex flex-wrap items-center gap-2 text-sm text-gray-600 dark:text-gray-400", children: [_jsxs("span", { className: "flex items-center gap-1", children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: formatDate(item.completedAt) })] }), _jsx("span", { className: "text-gray-400 dark:text-gray-600", children: "\u2022" }), _jsxs("span", { className: "capitalize", children: [item.mode, " mode"] }), item.category && (_jsxs(_Fragment, { children: [_jsx("span", { className: "text-gray-400 dark:text-gray-600", children: "\u2022" }), _jsx("span", { className: "capitalize", children: item.category })] }))] })] })] }) }, item.id))) }), history.length < total && (_jsx("div", { className: "mt-6 text-center", children: _jsx("button", { onClick: loadMore, disabled: loadingMore, className: "min-h-[44px] px-6 py-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed", children: loadingMore ? (_jsxs("span", { className: "flex items-center justify-center gap-2", children: [_jsx("div", { className: "animate-spin rounded-full h-5 w-5 border-b-2 border-gray-700 dark:border-gray-300" }), "Loading..."] })) : (`Load More (${history.length} of ${total})`) }) })), _jsxs("div", { className: "mt-4 text-center text-sm text-gray-500 dark:text-gray-500", children: ["Showing ", history.length, " of ", total, " completed dares"] })] }))] })] })] }));
};
