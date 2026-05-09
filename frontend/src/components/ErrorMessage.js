import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const ErrorMessage = ({ message, mode = 'chill', onRetry, className = '' }) => {
    // Mode-aware styling
    const modeColors = {
        chill: 'bg-blue-50 dark:bg-blue-900/20 border-chill-primary text-blue-900 dark:text-blue-200',
        chaos: 'bg-orange-50 dark:bg-orange-900/20 border-chaos-primary text-orange-900 dark:text-orange-200',
        wholesome: 'bg-emerald-50 dark:bg-emerald-900/20 border-wholesome-primary text-emerald-900 dark:text-emerald-200'
    };
    // Mode-aware emojis
    const modeEmojis = {
        chill: '😕',
        chaos: '💥',
        wholesome: '🌻'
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
    return (_jsx("div", { className: `rounded-lg border-2 p-6 ${modeColors[mode]} ${className}`, role: "alert", "aria-live": "assertive", children: _jsxs("div", { className: "flex flex-col items-center text-center gap-4", children: [_jsx("div", { className: "text-4xl", role: "img", "aria-label": "error", children: modeEmojis[mode] }), _jsx("p", { className: "text-base font-medium leading-relaxed max-w-md", children: message }), onRetry && (_jsx("button", { onClick: onRetry, className: `
              min-h-[44px] px-6 py-3 rounded-lg text-white font-medium
              transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2
              ${buttonColors[mode]}
            `, children: retryText[mode] }))] }) }));
};
