import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { swService } from '../services/swService';
export const UpdateNotification = () => {
    const [showUpdate, setShowUpdate] = useState(false);
    useEffect(() => {
        const handleUpdateAvailable = () => {
            setShowUpdate(true);
        };
        // Listen for service worker updates
        window.addEventListener('sw-update-available', handleUpdateAvailable);
        return () => {
            window.removeEventListener('sw-update-available', handleUpdateAvailable);
        };
    }, []);
    const handleUpdate = () => {
        swService.skipWaiting();
        window.location.reload();
    };
    const handleDismiss = () => {
        setShowUpdate(false);
    };
    if (!showUpdate) {
        return null;
    }
    return (_jsx("div", { className: "fixed bottom-4 left-4 right-4 z-50 max-w-md mx-auto", children: _jsx("div", { className: "bg-blue-600 dark:bg-blue-500 text-white rounded-lg shadow-lg p-4", children: _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("div", { className: "flex-shrink-0", children: _jsx("span", { className: "text-2xl", children: "\uD83D\uDD04" }) }), _jsxs("div", { className: "flex-1", children: [_jsx("h3", { className: "font-medium mb-1", children: "Update Available" }), _jsx("p", { className: "text-sm text-blue-100 mb-3", children: "A new version of Darely is available with improvements and bug fixes." }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: handleUpdate, className: "min-h-[36px] px-4 py-2 bg-white text-blue-600 rounded-md text-sm font-medium hover:bg-blue-50 transition-colors", children: "Update Now" }), _jsx("button", { onClick: handleDismiss, className: "min-h-[36px] px-4 py-2 text-blue-100 hover:text-white text-sm font-medium transition-colors", children: "Later" })] })] })] }) }) }));
};
