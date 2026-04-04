import React, { Component, ReactNode } from 'react';
import { errorService, AppError } from '../services/errorService';

interface ErrorBoundaryState {
  hasError: boolean;
  error: AppError | null;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: AppError, retry: () => void) => ReactNode;
  onError?: (error: AppError) => void;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const appError = errorService.createError(error, {
      component: 'ErrorBoundary'
    });
    
    return {
      hasError: true,
      error: appError
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    const appError = errorService.createError(error, {
      component: errorInfo.componentStack?.split('\n')[1]?.trim()
    });
    
    errorService.logError(appError);
    this.props.onError?.(appError);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.handleRetry);
      }

      return <DefaultErrorFallback error={this.state.error} onRetry={this.handleRetry} />;
    }

    return this.props.children;
  }
}

interface DefaultErrorFallbackProps {
  error: AppError;
  onRetry: () => void;
}

const DefaultErrorFallback: React.FC<DefaultErrorFallbackProps> = ({ error, onRetry }) => {
  const mode = getCurrentMode();
  
  const getEmoji = () => {
    switch (mode) {
      case 'chaos': return '💥';
      case 'wholesome': return '🌈';
      default: return '😕';
    }
  };

  const getTitle = () => {
    switch (mode) {
      case 'chaos': return 'Chaos Overload!';
      case 'wholesome': return 'Oops, Something Happened!';
      default: return 'Something Went Wrong';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6 animate-bounce">{getEmoji()}</div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          {getTitle()}
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          {error.userMessage}
        </p>
        <div className="flex flex-col gap-3">
          <button
            onClick={onRetry}
            className="min-h-[44px] px-6 py-3 rounded-lg bg-blue-600 dark:bg-blue-500 text-white font-medium hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
          >
            {errorService.getRetryButtonText(error)}
          </button>
          <button
            onClick={() => window.location.reload()}
            className="min-h-[44px] px-6 py-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            Refresh Page
          </button>
        </div>
        {process.env.NODE_ENV === 'development' && (
          <details className="mt-6 text-left">
            <summary className="cursor-pointer text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
              Error Details (Dev)
            </summary>
            <pre className="mt-2 p-3 bg-gray-100 dark:bg-gray-800 rounded text-xs overflow-auto">
              {JSON.stringify(error, null, 2)}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
};

// Helper function to get current mode
function getCurrentMode(): string {
  try {
    const authStore = localStorage.getItem('auth-store');
    if (authStore) {
      const parsed = JSON.parse(authStore);
      return parsed.state?.user?.currentMode || 'chill';
    }
  } catch {
    // Fallback to chill mode
  }
  return 'chill';
}