import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const Button = ({ variant = 'primary', loading = false, mode = 'chill', children, className = '', disabled, ...props }) => {
    const baseClasses = 'min-h-[44px] min-w-[44px] px-6 py-3 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2';
    const variantClasses = {
        primary: {
            chill: 'bg-chill-primary hover:bg-blue-600 text-white focus:ring-chill-primary dark:bg-chill-primary dark:hover:bg-blue-600',
            chaos: 'bg-chaos-primary hover:bg-amber-600 text-white focus:ring-chaos-primary dark:bg-chaos-primary dark:hover:bg-amber-600',
            wholesome: 'bg-wholesome-primary hover:bg-emerald-500 text-white focus:ring-wholesome-primary dark:bg-wholesome-primary dark:hover:bg-emerald-500'
        },
        secondary: {
            chill: 'border-2 border-chill-primary text-chill-primary hover:bg-chill-accent focus:ring-chill-primary dark:border-chill-secondary dark:text-chill-secondary dark:hover:bg-chill-primary/10',
            chaos: 'border-2 border-chaos-primary text-chaos-primary hover:bg-chaos-accent focus:ring-chaos-primary dark:border-chaos-secondary dark:text-chaos-secondary dark:hover:bg-chaos-primary/10',
            wholesome: 'border-2 border-wholesome-primary text-wholesome-primary hover:bg-wholesome-accent focus:ring-wholesome-primary dark:border-wholesome-secondary dark:text-wholesome-secondary dark:hover:bg-wholesome-primary/10'
        },
        tertiary: {
            chill: 'text-chill-primary hover:bg-chill-accent focus:ring-chill-primary dark:text-chill-secondary dark:hover:bg-chill-primary/10',
            chaos: 'text-chaos-primary hover:bg-chaos-accent focus:ring-chaos-primary dark:text-chaos-secondary dark:hover:bg-chaos-primary/10',
            wholesome: 'text-wholesome-primary hover:bg-wholesome-accent focus:ring-wholesome-primary dark:text-wholesome-secondary dark:hover:bg-wholesome-primary/10'
        }
    };
    const modeClasses = variantClasses[variant][mode];
    const combinedClasses = `${baseClasses} ${modeClasses} ${className}`;
    return (_jsx("button", { className: combinedClasses, disabled: disabled || loading, ...props, children: loading ? (_jsxs("span", { className: "flex items-center justify-center gap-2", children: [_jsx("div", { className: "animate-spin rounded-full h-5 w-5 border-b-2 border-current" }), _jsx("span", { children: "Loading..." })] })) : (children) }));
};
