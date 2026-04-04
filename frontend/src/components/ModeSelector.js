import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
const modeConfig = {
    chill: {
        label: 'Chill',
        emoji: '✨',
        description: 'Relaxed, low-pressure vibes',
        color: 'bg-chill-primary hover:bg-blue-600 text-white',
        activeColor: 'bg-chill-primary ring-2 ring-chill-secondary',
        inactiveColor: 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
    },
    chaos: {
        label: 'Chaos',
        emoji: '🔥',
        description: 'Spontaneous, energetic action',
        color: 'bg-chaos-primary hover:bg-amber-600 text-white',
        activeColor: 'bg-chaos-primary ring-2 ring-chaos-secondary',
        inactiveColor: 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
    },
    wholesome: {
        label: 'Wholesome',
        emoji: '💚',
        description: 'Kind, community-focused',
        color: 'bg-wholesome-primary hover:bg-emerald-500 text-white',
        activeColor: 'bg-wholesome-primary ring-2 ring-wholesome-secondary',
        inactiveColor: 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
    }
};
export const ModeSelector = ({ currentMode, onModeChange, disabled = false, className = '' }) => {
    const [isChanging, setIsChanging] = useState(false);
    const handleModeClick = async (mode) => {
        if (mode === currentMode || disabled || isChanging)
            return;
        setIsChanging(true);
        try {
            await onModeChange(mode);
        }
        finally {
            setIsChanging(false);
        }
    };
    return (_jsxs("div", { className: `${className}`, children: [_jsxs("div", { className: "text-center mb-4", children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900 dark:text-white mb-1", children: "Choose Your Vibe" }), _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: "Switch modes to match your mood" })] }), _jsx("div", { className: "flex flex-col sm:flex-row gap-3 justify-center", children: Object.keys(modeConfig).map((mode) => {
                    const config = modeConfig[mode];
                    const isActive = mode === currentMode;
                    const buttonColor = isActive ? config.activeColor : config.inactiveColor;
                    return (_jsx("button", { onClick: () => handleModeClick(mode), disabled: disabled || isChanging, className: `
                min-h-[44px] px-6 py-4 rounded-xl font-medium transition-all
                disabled:opacity-50 disabled:cursor-not-allowed
                focus:outline-none focus:ring-2 focus:ring-offset-2
                ${buttonColor}
                ${isActive ? 'scale-105 shadow-lg' : 'hover:scale-105'}
              `, "aria-pressed": isActive, "aria-label": `${config.label} mode: ${config.description}`, children: _jsxs("div", { className: "flex flex-col items-center gap-2", children: [_jsx("span", { className: "text-3xl", role: "img", "aria-hidden": "true", children: config.emoji }), _jsx("span", { className: "text-base font-bold", children: config.label }), _jsx("span", { className: "text-xs opacity-90", children: config.description })] }) }, mode));
                }) }), isChanging && (_jsx("div", { className: "text-center mt-4", children: _jsxs("div", { className: "inline-flex items-center gap-2 text-gray-600 dark:text-gray-400", children: [_jsx("div", { className: "animate-spin rounded-full h-4 w-4 border-b-2 border-current" }), _jsx("span", { className: "text-sm", children: "Switching modes..." })] }) }))] }));
};
