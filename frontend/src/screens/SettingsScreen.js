import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { ModeSelector } from '../components/ModeSelector';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';
import { ThemeToggle } from '../components/ThemeToggle';
const API_BASE = '/api';
export const SettingsScreen = () => {
    const navigate = useNavigate();
    const { user, logout, setUser } = useAuthStore();
    const [isUpdating, setIsUpdating] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const handleModeChange = async (newMode) => {
        if (!user)
            return;
        setIsUpdating(true);
        setError(null);
        setSuccessMessage(null);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE}/users/preferences`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    mode: newMode,
                }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to update mode');
            }
            const data = await response.json();
            setUser(data);
            setSuccessMessage(`Mode changed to ${newMode}!`);
            setTimeout(() => setSuccessMessage(null), 3000);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update mode');
        }
        finally {
            setIsUpdating(false);
        }
    };
    const handleNotificationToggle = async () => {
        if (!user)
            return;
        setIsUpdating(true);
        setError(null);
        setSuccessMessage(null);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE}/users/preferences`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    notificationsEnabled: !user.notificationsEnabled,
                }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to update preferences');
            }
            const data = await response.json();
            setUser(data);
            setSuccessMessage('Notification preferences updated!');
            setTimeout(() => setSuccessMessage(null), 3000);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update preferences');
        }
        finally {
            setIsUpdating(false);
        }
    };
    const handleSignOut = async () => {
        try {
            await logout();
            navigate('/signin');
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to sign out');
        }
    };
    const handleBack = () => {
        navigate('/');
    };
    if (!user) {
        return (_jsx("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center", children: _jsx(LoadingSpinner, {}) }));
    }
    return (_jsxs("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-900", children: [_jsx("div", { className: "bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700", children: _jsxs("div", { className: "max-w-4xl mx-auto px-4 py-4 flex items-center", children: [_jsx("button", { onClick: handleBack, className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors mr-2", "aria-label": "Back to home", children: _jsx("span", { className: "text-2xl", children: "\u2190" }) }), _jsx("h1", { className: "text-xl font-bold text-gray-900 dark:text-white", children: "Settings" })] }) }), _jsxs("div", { className: "max-w-4xl mx-auto px-4 py-8", children: [successMessage && (_jsx("div", { className: "mb-6 p-4 bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700 rounded-lg", children: _jsx("p", { className: "text-green-800 dark:text-green-200 text-center", children: successMessage }) })), error && (_jsx("div", { className: "mb-6", children: _jsx(ErrorMessage, { message: error, mode: user.currentMode, onRetry: () => setError(null) }) })), _jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900 dark:text-white mb-4", children: "Account Information" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700", children: [_jsx("span", { className: "text-gray-600 dark:text-gray-400", children: "Email" }), _jsx("span", { className: "text-gray-900 dark:text-white font-medium", children: user.email })] }), _jsxs("div", { className: "flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700", children: [_jsx("span", { className: "text-gray-600 dark:text-gray-400", children: "Current Mode" }), _jsx("span", { className: "text-gray-900 dark:text-white font-medium capitalize", children: user.currentMode })] }), _jsxs("div", { className: "flex items-center justify-between py-3", children: [_jsx("span", { className: "text-gray-600 dark:text-gray-400", children: "Member Since" }), _jsx("span", { className: "text-gray-900 dark:text-white font-medium", children: new Date(user.createdAt).toLocaleDateString() })] })] })] }), _jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900 dark:text-white mb-4", children: "Dare Mode" }), _jsx(ModeSelector, { currentMode: user.currentMode, onModeChange: handleModeChange, disabled: isUpdating })] }), _jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900 dark:text-white mb-6", children: "Preferences" }), _jsxs("div", { className: "space-y-6", children: [_jsx(ThemeToggle, {}), _jsxs("div", { className: "flex items-center justify-between py-3 border-t border-gray-200 dark:border-gray-700 pt-6", children: [_jsxs("div", { className: "flex-1", children: [_jsx("h3", { className: "text-gray-900 dark:text-white font-medium mb-1", children: "Daily Notifications" }), _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: "Get reminded to complete your daily dare" })] }), _jsx("button", { onClick: handleNotificationToggle, disabled: isUpdating, className: `relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${user.notificationsEnabled
                                                    ? 'bg-blue-600 dark:bg-blue-500'
                                                    : 'bg-gray-300 dark:bg-gray-600'}`, role: "switch", "aria-checked": user.notificationsEnabled, "aria-label": "Toggle notifications", children: _jsx("span", { className: `inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${user.notificationsEnabled ? 'translate-x-7' : 'translate-x-1'}` }) })] })] })] }), _jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900 dark:text-white mb-4", children: "Actions" }), _jsx(Button, { onClick: handleSignOut, variant: "primary", mode: user.currentMode, className: "w-full bg-red-600 dark:bg-red-500 hover:bg-red-700 dark:hover:bg-red-600 focus:ring-red-500", children: "Sign Out" })] })] })] }));
};
