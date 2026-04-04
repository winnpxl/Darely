import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { swService } from './services/swService';
import { performanceMonitor, preloadCriticalResources } from './utils/performance';
// Initialize performance monitoring
performanceMonitor.init();
// Preload critical resources
preloadCriticalResources();
// Register service worker
if (import.meta.env.PROD) {
    swService.register().then((registration) => {
        if (registration) {
            console.log('PWA ready: Service Worker registered');
            // Check for updates every minute
            swService.startUpdateCheck(60000);
        }
    });
}
ReactDOM.createRoot(document.getElementById('root')).render(_jsx(React.StrictMode, { children: _jsx(App, {}) }));
