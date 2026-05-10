/**
 * Network status detection and management service
 */

type NetworkStatusListener = (isOnline: boolean) => void;

class NetworkService {
  private listeners: Set<NetworkStatusListener> = new Set();
  private isOnline: boolean = navigator.onLine;
  private retryTimeouts: Set<ReturnType<typeof setTimeout>> = new Set();

  constructor() {
    this.setupEventListeners();
  }

  /**
   * Set up browser online/offline event listeners
   */
  private setupEventListeners(): void {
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
  public getStatus(): boolean {
    return this.isOnline;
  }

  /**
   * Add a listener for network status changes
   */
  public addListener(listener: NetworkStatusListener): () => void {
    this.listeners.add(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Notify all listeners of status change
   */
  private notifyListeners(isOnline: boolean): void {
    this.listeners.forEach(listener => {
      try {
        listener(isOnline);
      } catch (error) {
        console.error('Error in network status listener:', error);
      }
    });
  }

  /**
   * Test actual connectivity by making a request
   */
  public async testConnectivity(): Promise<boolean> {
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
    } catch (error) {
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
  public scheduleRetry(callback: () => void, delayMs: number = 5000): () => void {
    const timeout = setTimeout(() => {
      this.retryTimeouts.delete(timeout);
      if (this.isOnline) {
        callback();
      } else {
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
  public clearRetries(): void {
    this.retryTimeouts.forEach(timeout => clearTimeout(timeout));
    this.retryTimeouts.clear();
  }

  /**
   * Get a human-readable status message
   */
  public getStatusMessage(): string {
    return this.isOnline 
      ? 'Connected' 
      : 'No internet connection. Changes will sync when connection is restored.';
  }

  /**
   * Check if we should show offline indicator
   */
  public shouldShowOfflineIndicator(): boolean {
    return !this.isOnline;
  }
}

export const networkService = new NetworkService();
