/**
 * Network status detection and management service
 */
class NetworkService {
    constructor() {
        this.listeners = new Set();
        this.isOnline = navigator.onLine;
        this.retryTimeouts = new Set();
        this.setupEventListeners();
    }
    /**
     * Set up browser online/offline event listeners
     */
    setupEventListeners() {
        const handleOnline = () => {
            this.isOnline = true;
            this.notifyListeners(true);
        };
        const handleOffline = () => {
            this.isOnline = false;
            this.notifyListeners(false);
        };
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
    }
    /**
     * Get current online status
     */
    getStatus() {
        return this.isOnline;
    }
    /**
     * Add a listener for network status changes
     */
    addListener(listener) {
        this.listeners.add(listener);
        // Return unsubscribe function
        return () => {
            this.listeners.delete(listener);
        };
    }
    /**
     * Notify all listeners of status change
     */
    notifyListeners(isOnline) {
        this.listeners.forEach(listener => {
            try {
                listener(isOnline);
            }
            catch (error) {
                console.error('Error in network status listener:', error);
            }
        });
    }
    /**
     * Test actual connectivity by making a request
     */
    async testConnectivity() {
        if (!navigator.onLine) {
            return false;
        }
        try {
            // Use a lightweight endpoint or create a ping endpoint
            const response = await fetch('/api/ping', {
                method: 'HEAD',
                cache: 'no-cache',
                signal: AbortSignal.timeout(5000) // 5 second timeout
            });
            const isConnected = response.ok;
            // Update status if it differs from browser's navigator.onLine
            if (isConnected !== this.isOnline) {
                this.isOnline = isConnected;
                this.notifyListeners(isConnected);
            }
            return isConnected;
        }
        catch (error) {
            // Network error means we're offline
            if (this.isOnline) {
                this.isOnline = false;
                this.notifyListeners(false);
            }
            return false;
        }
    }
    /**
     * Schedule a retry when connection is restored
     */
    scheduleRetry(callback, delayMs = 5000) {
        const timeout = setTimeout(() => {
            this.retryTimeouts.delete(timeout);
            if (this.isOnline) {
                callback();
            }
            else {
                // Reschedule if still offline
                this.scheduleRetry(callback, Math.min(delayMs * 1.5, 30000)); // Exponential backoff, max 30s
            }
        }, delayMs);
        this.retryTimeouts.add(timeout);
        // Return cancel function
        return () => {
            clearTimeout(timeout);
            this.retryTimeouts.delete(timeout);
        };
    }
    /**
     * Clear all scheduled retries
     */
    clearRetries() {
        this.retryTimeouts.forEach(timeout => clearTimeout(timeout));
        this.retryTimeouts.clear();
    }
    /**
     * Get a human-readable status message
     */
    getStatusMessage() {
        return this.isOnline
            ? 'Connected'
            : 'No internet connection. Changes will sync when connection is restored.';
    }
    /**
     * Check if we should show offline indicator
     */
    shouldShowOfflineIndicator() {
        return !this.isOnline;
    }
}
export const networkService = new NetworkService();
