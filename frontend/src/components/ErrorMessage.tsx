import { CircleAlert } from 'kubai-icons-react';
import React from 'react';
import { Mode } from '../types';

interface ErrorMessageProps {
  message: string;
  mode?: Mode;
  onRetry?: () => void;
  className?: string;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  mode = 'chill',
  onRetry,
  className = ''
}) => {
  // Mode-aware styling
  const modeColors = {
    chill: 'bg-blue-50 dark:bg-blue-900/20 border-chill-primary text-blue-900 dark:text-blue-200',
    chaos: 'bg-orange-50 dark:bg-orange-900/20 border-chaos-primary text-orange-900 dark:text-orange-200',
    wholesome: 'bg-emerald-50 dark:bg-emerald-900/20 border-wholesome-primary text-emerald-900 dark:text-emerald-200'
  };

  // Mode-aware retry button text
  const retryText = {
    chill: 'Try Again',
    chaos: 'RETRY NOW!',
    wholesome: 'Let\'s Try Again'
  };

  // Mode-aware button colors
  const buttonColors = {
    chill: 'bg-chill-primary hover:bg-blue-600 focus:ring-chill-primary',
    chaos: 'bg-chaos-primary hover:bg-amber-600 focus:ring-chaos-primary',
    wholesome: 'bg-wholesome-primary hover:bg-emerald-500 focus:ring-wholesome-primary'
  };

  return (
    <div
      className={`rounded-lg border-2 p-6 ${modeColors[mode]} ${className}`}
      role="alert"
      aria-live="assertive"
    >
      <div className="flex flex-col items-center text-center gap-4">
        <div className="text-4xl" role="img" aria-label="error">
          <CircleAlert size={40} className="inline-block align-middle shrink-0" aria-hidden="true" />
        </div>
        <p className="text-base font-medium leading-relaxed max-w-md">
          {message}
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className={`
              min-h-[44px] px-6 py-3 rounded-lg text-white font-medium
              transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2
              ${buttonColors[mode]}
            `}
          >
            {retryText[mode]}
          </button>
        )}
      </div>
    </div>
  );
};
