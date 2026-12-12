export type NotificationPermission = 'default' | 'granted' | 'denied';

interface PushSubscriptionData {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

class NotificationService {
  private baseUrl = '/api';

  /**
   * Check if push notifications are supported in this browser
   */
  public isSupported(): boolean {
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  }

  /**
   * Get current notification permission status
   */
  public getPermissionStatus(): NotificationPermission {
    if (!this.isSupported()) {
      return 'denied';
    }
    return Notification.permission as NotificationPermission;
  }

  /**
   * Request notification permission from the user
   */
  public async requestPermission(): Promise<NotificationPermission> {
    if (!this.isSupported()) {
      return 'denied';
    }

    try {
      const permission = await Notification.requestPermission();
      return permission as NotificationPermission;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return 'denied';
    }
  }

  /**
   * Subscribe to push notifications
   */
  public async subscribe(): Promise<boolean> {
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
      const publicKey = await this.getVapidPublicKey();
      if (!publicKey) return false;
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
        applicationServerKey: this.urlBase64ToUint8Array(publicKey).buffer as BufferSource
      });

      return await this.sendSubscriptionToBackend(subscription);
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      return false;
    }
  }

  /**
   * Unsubscribe from push notifications
   */
  public async unsubscribe(): Promise<boolean> {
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
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      return false;
    }
  }

  /**
   * Check if currently subscribed to push notifications
   */
  public async isSubscribed(): Promise<boolean> {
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
    } catch (error) {
      console.error('Error checking subscription status:', error);
      return false;
    }
  }

  /**
   * Show a local notification (for testing or immediate feedback)
   */
  public async showNotification(title: string, options?: NotificationOptions): Promise<void> {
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
      } else {
        // Fallback to regular notification
        new Notification(title, options);
      }
    } catch (error) {
      console.error('Error showing notification:', error);
    }
  }

  /**
   * Get or register service worker
   */
  private waitForActiveWorker(): Promise<ServiceWorkerRegistration | null> {
    return new Promise(resolve => {
      const timeout = setTimeout(() => resolve(null), 10000);
      navigator.serviceWorker.ready.then(registration => {
        clearTimeout(timeout);
        resolve(registration);
      }, () => {
        clearTimeout(timeout);
        resolve(null);
      });
    });
  }

  private async getServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
    if (!('serviceWorker' in navigator)) {
      return null;
    }

    try {
      // Check if already registered
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        return registration.active ? registration : await this.waitForActiveWorker();
      }

      // Register new service worker (will be created in PWA implementation)
      // For now, we'll use a minimal service worker
      await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      return await this.waitForActiveWorker();
    } catch (error) {
      console.error('Service worker registration failed:', error);
      return null;
    }
  }

  /**
   * Send subscription to backend
   */
  private async sendSubscriptionToBackend(subscription: PushSubscription): Promise<boolean> {
    try {
      const subscriptionData: PushSubscriptionData = {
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
        body: JSON.stringify({ subscription: subscriptionData })
      });

      return response.ok;
    } catch (error) {
      console.error('Error sending subscription to backend:', error);
      return false;
    }
  }

  /**
   * Remove subscription from backend
   */
  private async removeSubscriptionFromBackend(): Promise<boolean> {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${this.baseUrl}/notifications/unsubscribe`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      return response.ok;
    } catch (error) {
      console.error('Error removing subscription from backend:', error);
      return false;
    }
  }

  /**
   * Convert VAPID public key to Uint8Array
   */
  private urlBase64ToUint8Array(base64String: string): Uint8Array {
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
  private arrayBufferToBase64(buffer: ArrayBuffer | null): string {
    if (!buffer) return '';
    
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
  private async getVapidPublicKey(): Promise<string | null> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${this.baseUrl}/notifications/config`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return null;
    const config = await response.json();
    return config.enabled ? config.publicKey : null;
  }
}

export const notificationService = new NotificationService();
