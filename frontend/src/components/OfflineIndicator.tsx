import { WifiOff } from 'kubai-icons-react';
import React from 'react';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

interface OfflineIndicatorProps {
  className?: string;
  showWhenConnecting?: boolean;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ 
  className = '',
  showWhenConnecting = true 
}) => {
  const { isOnline, isConnecting } = useNetworkStatus();

  if (isOnline && !isConnecting) {
    return null;
  }

  if (isConnecting && !showWhenConnecting) {
    return null;
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {isConnecting ? (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600 dark:border-yellow-400"></div>
          <span className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
            Connecting...
          </span>
        </>
      ) : (
        <>
          <WifiOff size={20} className="inline-block align-middle shrink-0" aria-hidden="true" />
          <span className="text-sm font-medium text-red-700 dark:text-red-300">
            Offline
          </span>
        </>
      )}
    </div>
  );
};

interface OfflineToastProps {
  onRetry?: () => void;
}

export const OfflineToast: React.FC<OfflineToastProps> = ({ onRetry }) => {
  const { isOnline, statusMessage } = useNetworkStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md">
      <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4 shadow-lg">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <WifiOff size={20} className="inline-block align-middle shrink-0" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-red-800 dark:text-red-200">
              No Internet Connection
            </p>
            <p className="text-sm text-red-600 dark:text-red-300 mt-1">
              {statusMessage}
            </p>
          </div>
          {onRetry && (
            <button
              onClick={onRetry}
              className="flex-shrink-0 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 transition-colors"
            >
              Retry
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
