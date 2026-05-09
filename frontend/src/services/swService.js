/**
 * Service Worker registration and management
 */
class ServiceWorkerService {
    constructor() {
        this.registration = null;
    }
    /**
     * Register the service worker
     */
    async register() {
        if (!('serviceWorker' in navigator)) {
            console.warn('Service Worker not supported');
            return null;
        }
        try {
            this.registration = await navigator.serviceWorker.register('/sw.js', {
                scope: '/'
            });
            console.log('Service Worker registered successfully:', this.registration);
            // Handle updates
            this.registration.addEventListener('updatefound', () => {
                const newWorker = this.registration?.installing;
                if (newWorker) {
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            // New service worker is available
                            this.showUpdateAvailable();
                        }
                    });
                }
            });
            return this.registration;
        }
        catch (error) {
            console.error('Service Worker registration failed:', error);
            return null;
        }
    }
    /**
     * Unregister the service worker
     */
    async unregister() {
        if (!this.registration) {
            return false;
        }
        try {
            const result = await this.registration.unregister();
            console.log('Service Worker unregistered:', result);
            return result;
        }
        catch (error) {
            console.error('Service Worker unregistration failed:', error);
            return false;
        }
    }
    /**
     * Update the service worker
     */
    async update() {
        if (!this.registration) {
            return;
        }
        try {
            await this.registration.update();
            console.log('Service Worker update check completed');
        }
        catch (error) {
            console.error('Service Worker update failed:', error);
        }
    }
    /**
     * Skip waiting and activate new service worker
     */
    skipWaiting() {
        if (this.registration?.waiting) {
            this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
    }
    /**
     * Get the current registration
     */
    getRegistration() {
        return this.registration;
    }
    /**
     * Check if service worker is supported
     */
    isSupported() {
        return 'serviceWorker' in navigator;
    }
    /**
     * Get service worker state
     */
    getState() {
        if (!navigator.serviceWorker.controller) {
            return 'not_registered';
        }
        return navigator.serviceWorker.controller.state;
    }
    /**
     * Show update available notification
     */
    showUpdateAvailable() {
        // This could trigger a UI notification to the user
        console.log('New app version available! Refresh to update.');
        // Dispatch custom event that components can listen to
        window.dispatchEvent(new CustomEvent('sw-update-available', {
            detail: { registration: this.registration }
        }));
    }
    /**
     * Listen for service worker messages
     */
    addMessageListener(callback) {
        navigator.serviceWorker.addEventListener('message', callback);
    }
    /**
     * Remove service worker message listener
     */
    removeMessageListener(callback) {
        navigator.serviceWorker.removeEventListener('message', callback);
    }
    /**
     * Send message to service worker
     */
    postMessage(message) {
        if (navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage(message);
        }
    }
    /**
     * Check for updates periodically
     */
    startUpdateCheck(intervalMs = 60000) {
        setInterval(() => {
            this.update();
        }, intervalMs);
    }
}
export const swService = new ServiceWorkerService();
