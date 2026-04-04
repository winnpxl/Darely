import React from 'react';
import { Mode } from '../types';

interface LoadingSpinnerProps {
  mode?: Mode;
  size?: 'sm' | 'md' | 'lg' | 'large';
  message?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  mode = 'chill',
  size = 'md',
  message,
  className = ''
}) => {
  // Mode-aware colors
  const modeColors = {
    chill: 'border-chill-primary dark:border-chill-secondary',
    chaos: 'border-chaos-primary dark:border-chaos-secondary',
    wholesome: 'border-wholesome-primary dark:border-wholesome-secondary'
  };

  // Size variants
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-3',
    large: 'h-16 w-16 border-4'
  };

  // Mode-aware loading messages
  const defaultMessages = {
    chill: 'Taking it easy...',
    chaos: 'LOADING! LOADING!',
    wholesome: 'Just a moment, friend...'
  };

  const displayMessage = message !== undefined ? message : defaultMessages[mode];

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div
        className={`animate-spin rounded-full border-t-transparent ${sizeClasses[size]} ${modeColors[mode]}`}
        role="status"
        aria-label="Loading"
      >
        <span className="sr-only">Loading...</span>
      </div>
      {displayMessage && (
        <p className="text-sm text-gray-600 dark:text-gray-400 animate-pulse">
          {displayMessage}
        </p>
      )}
    </div>
  );
};
