class NotificationService {
    constructor() {
        this.baseUrl = 'http://localhost:5000/api';
    }
    /**
     * Check if push notifications are supported in this browser
     */
    isSupported() {
        return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    }
    /**
     * Get current notification permission status
     */
    getPermissionStatus() {
        if (!this.isSupported()) {
            return 'denied';
        }
        return Notification.permission;
    }
    /**
     * Request notification permission from the user
     */
    async requestPermission() {
        if (!this.isSupported()) {
            return 'denied';
        }
        try {
            const permission = await Notification.requestPermission();
            return permission;
        }
        catch (error) {
            console.error('Error requesting notification permission:', error);
            return 'denied';
        }
    }
    /**
     * Subscribe to push notifications
     */
    async subscribe() {
        if (!this.isSupported()) {
            console.warn('Push notifications not supported');
            return false;
        }
        const permission = this.getPermissionStatus();
        if (permission !== 'granted') {
            console.warn('Notification permission not granted');
            return false;
        }
        try {
            // Register service worker if not already registered
            const registration = await this.getServiceWorkerRegistration();
            if (!registration) {
                console.error('Service worker registration failed');
                return false;
            }
            // Check if already subscribed
            const existingSubscription = await registration.pushManager.getSubscription();
            if (existingSubscription) {
                // Send existing subscription to backend
                return await this.sendSubscriptionToBackend(existingSubscription);
            }
            // Create new subscription
            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: this.urlBase64ToUint8Array(this.getVapidPublicKey()).buffer
            });
            return await this.sendSubscriptionToBackend(subscription);
        }
        catch (error) {
            console.error('Error subscribing to push notifications:', error);
            return false;
        }
    }
    /**
     * Unsubscribe from push notifications
     */
    async unsubscribe() {
        if (!this.isSupported()) {
            return false;
        }
        try {
            const registration = await this.getServiceWorkerRegistration();
            if (!registration) {
                return false;
            }
            const subscription = await registration.pushManager.getSubscription();
            if (!subscription) {
                return true; // Already unsubscribed
            }
            // Unsubscribe from push manager
            const unsubscribed = await subscription.unsubscribe();
            if (unsubscribed) {
                // Remove subscription from backend
                await this.removeSubscriptionFromBackend();
            }
            return unsubscribed;
        }
        catch (error) {
            console.error('Error unsubscribing from push notifications:', error);
            return false;
        }
    }
    /**
     * Check if currently subscribed to push notifications
     */
    async isSubscribed() {
        if (!this.isSupported()) {
            return false;
        }
        try {
            const registration = await this.getServiceWorkerRegistration();
            if (!registration) {
                return false;
            }
            const subscription = await registration.pushManager.getSubscription();
            return subscription !== null;
        }
        catch (error) {
            console.error('Error checking subscription status:', error);
            return false;
        }
    }
    /**
     * Show a local notification (for testing or immediate feedback)
     */
    async showNotification(title, options) {
        if (!this.isSupported() || this.getPermissionStatus() !== 'granted') {
            console.warn('Cannot show notification: permission not granted');
            return;
        }
        try {
            const registration = await this.getServiceWorkerRegistration();
            if (registration) {
                await registration.showNotification(title, {
                    icon: '/icon-192x192.png',
                    badge: '/icon-192x192.png',
                    ...options
                });
            }
            else {
                // Fallback to regular notification
                new Notification(title, options);
            }
        }
        catch (error) {
            console.error('Error showing notification:', error);
        }
    }
    /**
     * Get or register service worker
     */
    async getServiceWorkerRegistration() {
        if (!('serviceWorker' in navigator)) {
            return null;
        }
        try {
            // Check if already registered
            const registration = await navigator.serviceWorker.getRegistration();
            if (registration) {
                return registration;
            }
            // Register new service worker (will be created in PWA implementation)
            // For now, we'll use a minimal service worker
            return await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        }
        catch (error) {
            console.error('Service worker registration failed:', error);
            return null;
        }
    }
    /**
     * Send subscription to backend
     */
    async sendSubscriptionToBackend(subscription) {
        try {
            const subscriptionData = {
                endpoint: subscription.endpoint,
                keys: {
                    p256dh: this.arrayBufferToBase64(subscription.getKey('p256dh')),
                    auth: this.arrayBufferToBase64(subscription.getKey('auth'))
                }
            };
            const token = localStorage.getItem('token');
            const response = await fetch(`${this.baseUrl}/notifications/subscribe`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(subscriptionData)
            });
            return response.ok;
        }
        catch (error) {
            console.error('Error sending subscription to backend:', error);
            return false;
        }
    }
    /**
     * Remove subscription from backend
     */
    async removeSubscriptionFromBackend() {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${this.baseUrl}/notifications/unsubscribe`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return response.ok;
        }
        catch (error) {
            console.error('Error removing subscription from backend:', error);
            return false;
        }
    }
    /**
     * Convert VAPID public key to Uint8Array
     */
    urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding)
            .replace(/-/g, '+')
            .replace(/_/g, '/');
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    }
    /**
     * Convert ArrayBuffer to base64 string
     */
    arrayBufferToBase64(buffer) {
        if (!buffer)
            return '';
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return window.btoa(binary);
    }
    /**
     * Get VAPID public key (this would normally come from environment variables)
     */
    getVapidPublicKey() {
        // This is a placeholder - in a real app, this would come from environment variables
        // For now, we'll use a dummy key that matches the backend
        return 'BEl62iUYgUivxIkv69yViEuiBIa40HI80NM9f53NlqKOYWXvTBHm4bjyPjs7VJSPJGzVUjzltiMrvfhfQlEQe2Q';
    }
}
export const notificationService = new NotificationService();
