/**
 * Service Worker registration and management
 */

class ServiceWorkerService {
  private registration: ServiceWorkerRegistration | null = null;

  /**
   * Register the service worker
   */
  public async register(): Promise<ServiceWorkerRegistration | null> {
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
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      return null;
    }
  }

  /**
   * Unregister the service worker
   */
  public async unregister(): Promise<boolean> {
    if (!this.registration) {
      return false;
    }

    try {
      const result = await this.registration.unregister();
      console.log('Service Worker unregistered:', result);
      return result;
    } catch (error) {
      console.error('Service Worker unregistration failed:', error);
      return false;
    }
  }

  /**
   * Update the service worker
   */
  public async update(): Promise<void> {
    if (!this.registration) {
      return;
    }

    try {
      await this.registration.update();
      console.log('Service Worker update check completed');
    } catch (error) {
      console.error('Service Worker update failed:', error);
    }
  }

  /**
   * Skip waiting and activate new service worker
   */
  public skipWaiting(): void {
    if (this.registration?.waiting) {
      this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
  }

  /**
   * Get the current registration
   */
  public getRegistration(): ServiceWorkerRegistration | null {
    return this.registration;
  }

  /**
   * Check if service worker is supported
   */
  public isSupported(): boolean {
    return 'serviceWorker' in navigator;
  }

  /**
   * Get service worker state
   */
  public getState(): string {
    if (!navigator.serviceWorker.controller) {
      return 'not_registered';
    }

    return navigator.serviceWorker.controller.state;
  }

  /**
   * Show update available notification
   */
  private showUpdateAvailable(): void {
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
  public addMessageListener(callback: (event: MessageEvent) => void): void {
    navigator.serviceWorker.addEventListener('message', callback);
  }

  /**
   * Remove service worker message listener
   */
  public removeMessageListener(callback: (event: MessageEvent) => void): void {
    navigator.serviceWorker.removeEventListener('message', callback);
  }

  /**
   * Send message to service worker
   */
  public postMessage(message: any): void {
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage(message);
    }
  }

  /**
   * Check for updates periodically
   */
  public startUpdateCheck(intervalMs: number = 60000): void {
    setInterval(() => {
      this.update();
    }, intervalMs);
  }
}

export const swService = new ServiceWorkerService();