/**
 * Performance monitoring and optimization utilities
 */

// Performance metrics interface
interface PerformanceMetrics {
  loadTime: number;
  domContentLoaded: number;
  firstContentfulPaint?: number;
  largestContentfulPaint?: number;
  firstInputDelay?: number;
  cumulativeLayoutShift?: number;
}

class PerformanceMonitor {
  private metrics: Partial<PerformanceMetrics> = {};

  /**
   * Initialize performance monitoring
   */
  public init(): void {
    if (typeof window === 'undefined') return;

    // Measure basic load times
    this.measureLoadTimes();

    // Measure Web Vitals if supported
    this.measureWebVitals();

    // Log metrics after page load
    window.addEventListener('load', () => {
      setTimeout(() => this.logMetrics(), 1000);
    });
  }

  /**
   * Measure basic load times
   */
  private measureLoadTimes(): void {
    if (!window.performance) return;

    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    if (navigation) {
      this.metrics.loadTime = navigation.loadEventEnd - navigation.loadEventStart;
      this.metrics.domContentLoaded = navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart;
    }
  }

  /**
   * Measure Web Vitals (Core Web Vitals)
   */
  private measureWebVitals(): void {
    // First Contentful Paint (FCP)
    this.observePerformanceEntry('paint', (entries) => {
      const fcpEntry = entries.find(entry => entry.name === 'first-contentful-paint');
      if (fcpEntry) {
        this.metrics.firstContentfulPaint = fcpEntry.startTime;
      }
    });

    // Largest Contentful Paint (LCP)
    this.observePerformanceEntry('largest-contentful-paint', (entries) => {
      const lcpEntry = entries[entries.length - 1]; // Get the latest LCP
      if (lcpEntry) {
        this.metrics.largestContentfulPaint = lcpEntry.startTime;
      }
    });

    // First Input Delay (FID)
    this.observePerformanceEntry('first-input', (entries) => {
      const fidEntry = entries[0] as PerformanceEventTiming | undefined;
      if (fidEntry) {
        this.metrics.firstInputDelay = fidEntry.processingStart - fidEntry.startTime;
      }
    });

    // Cumulative Layout Shift (CLS)
    this.observePerformanceEntry('layout-shift', (entries) => {
      let clsValue = 0;
      for (const entry of entries) {
        if (!(entry as any).hadRecentInput) {
          clsValue += (entry as any).value;
        }
      }
      this.metrics.cumulativeLayoutShift = clsValue;
    });
  }

  /**
   * Observe performance entries
   */
  private observePerformanceEntry(
    entryType: string, 
    callback: (entries: PerformanceEntry[]) => void
  ): void {
    if (!('PerformanceObserver' in window)) return;

    try {
      const observer = new PerformanceObserver((list) => {
        callback(list.getEntries());
      });
      
      observer.observe({ entryTypes: [entryType] });
    } catch (error) {
      // Some entry types might not be supported
      console.debug(`Performance observer for ${entryType} not supported`);
    }
  }

  /**
   * Log performance metrics
   */
  private logMetrics(): void {
    if (import.meta.env.DEV) {
      console.group('🚀 Performance Metrics');
      console.log('Load Time:', this.metrics.loadTime?.toFixed(2) + 'ms');
      console.log('DOM Content Loaded:', this.metrics.domContentLoaded?.toFixed(2) + 'ms');
      
      if (this.metrics.firstContentfulPaint) {
        console.log('First Contentful Paint:', this.metrics.firstContentfulPaint.toFixed(2) + 'ms');
      }
      
      if (this.metrics.largestContentfulPaint) {
        console.log('Largest Contentful Paint:', this.metrics.largestContentfulPaint.toFixed(2) + 'ms');
      }
      
      if (this.metrics.firstInputDelay) {
        console.log('First Input Delay:', this.metrics.firstInputDelay.toFixed(2) + 'ms');
      }
      
      if (this.metrics.cumulativeLayoutShift) {
        console.log('Cumulative Layout Shift:', this.metrics.cumulativeLayoutShift.toFixed(4));
      }
      
      console.groupEnd();
    }

    // In production, you might want to send these metrics to an analytics service
    this.reportMetrics();
  }

  /**
   * Report metrics to analytics (placeholder)
   */
  private reportMetrics(): void {
    // In a real app, you might send these to Google Analytics, DataDog, etc.
    if (import.meta.env.PROD) {
      // Example: analytics.track('performance_metrics', this.metrics);
    }
  }

  /**
   * Get current metrics
   */
  public getMetrics(): Partial<PerformanceMetrics> {
    return { ...this.metrics };
  }
}

/**
 * Debounce function for performance optimization
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Throttle function for performance optimization
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Lazy load images with intersection observer
 */
export function lazyLoadImages(): void {
  if (!('IntersectionObserver' in window)) {
    // Fallback for browsers without IntersectionObserver
    return;
  }

  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target as HTMLImageElement;
        const src = img.dataset.src;
        
        if (src) {
          img.src = src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      }
    });
  });

  // Observe all images with data-src attribute
  document.querySelectorAll('img[data-src]').forEach(img => {
    imageObserver.observe(img);
  });
}

/**
 * Preload critical resources
 */
export function preloadCriticalResources(): void {
  // Preload critical fonts
  const fontLinks: string[] = [
    // Add any critical fonts here
  ];

  fontLinks.forEach(href => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'font';
    link.type = 'font/woff2';
    link.crossOrigin = 'anonymous';
    link.href = href;
    document.head.appendChild(link);
  });

  // Preload critical API endpoints
  const criticalEndpoints = ['/api/dares/today'];
  
  criticalEndpoints.forEach(endpoint => {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = endpoint;
    document.head.appendChild(link);
  });
}

/**
 * Optimize bundle loading
 */
export function optimizeBundleLoading(): void {
  // Prefetch route chunks when hovering over navigation links
  const navLinks = document.querySelectorAll('a[href^="/"]');
  
  navLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
      const href = (link as HTMLAnchorElement).href;
      const route = new URL(href).pathname;
      
      // Prefetch the route chunk
      import(/* webpackChunkName: "route-[request]" */ `../screens${route}Screen.tsx`)
        .catch(() => {
          // Route might not exist or already loaded
        });
    }, { once: true });
  });
}

// Create and export the performance monitor instance
export const performanceMonitor = new PerformanceMonitor();
