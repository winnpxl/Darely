import { Sparkles, Flame, Heart } from 'kubai-icons-react';
import React, { useState } from 'react';
import { Mode } from '../types';

interface ModeSelectorProps {
  currentMode: Mode;
  onModeChange: (mode: Mode) => void;
  disabled?: boolean;
  className?: string;
}

const modeConfig = {
  chill: {
    label: 'Chill',
    icon: Sparkles,
    description: 'Relaxed, low-pressure vibes',
    color: 'bg-chill-primary hover:bg-blue-600 text-white',
    activeColor: 'bg-chill-primary ring-2 ring-chill-secondary',
    inactiveColor: 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
  },
  chaos: {
    label: 'Chaos',
    icon: Flame,
    description: 'Spontaneous, energetic action',
    color: 'bg-chaos-primary hover:bg-amber-600 text-white',
    activeColor: 'bg-chaos-primary ring-2 ring-chaos-secondary',
    inactiveColor: 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
  },
  wholesome: {
    label: 'Wholesome',
    icon: Heart,
    description: 'Kind, community-focused',
    color: 'bg-wholesome-primary hover:bg-emerald-500 text-white',
    activeColor: 'bg-wholesome-primary ring-2 ring-wholesome-secondary',
    inactiveColor: 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
  }
};

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  currentMode,
  onModeChange,
  disabled = false,
  className = ''
}) => {
  const [isChanging, setIsChanging] = useState(false);

  const handleModeClick = async (mode: Mode) => {
    if (mode === currentMode || disabled || isChanging) return;

    setIsChanging(true);
    try {
      await onModeChange(mode);
    } finally {
      setIsChanging(false);
    }
  };

  return (
    <div className={`${className}`}>
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
          Choose Your Vibe
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Switch modes to match your mood
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        {(Object.keys(modeConfig) as Mode[]).map((mode) => {
          const config = modeConfig[mode];
          const isActive = mode === currentMode;
          const buttonColor = isActive ? config.activeColor : config.inactiveColor;

          return (
            <button
              key={mode}
              onClick={() => handleModeClick(mode)}
              disabled={disabled || isChanging}
              className={`
                min-h-[44px] px-6 py-4 rounded-xl font-medium transition-all
                disabled:opacity-50 disabled:cursor-not-allowed
                focus:outline-none focus:ring-2 focus:ring-offset-2
                ${buttonColor}
                ${isActive ? 'scale-105 shadow-lg' : 'hover:scale-105'}
              `}
              aria-pressed={isActive}
              aria-label={`${config.label} mode: ${config.description}`}
            >
              <div className="flex flex-col items-center gap-2">
                <span className="text-3xl" role="img" aria-hidden="true">
                  <config.icon size={32} className="inline-block align-middle shrink-0" aria-hidden="true" />
                </span>
                <span className="text-base font-bold">{config.label}</span>
                <span className="text-xs opacity-90">{config.description}</span>
              </div>
            </button>
          );
        })}
      </div>

      {isChanging && (
        <div className="text-center mt-4">
          <div className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
            <span className="text-sm">Switching modes...</span>
          </div>
        </div>
      )}
    </div>
  );
};
