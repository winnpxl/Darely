import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
export const StreakDisplay = ({ streak, mode = 'chill', showCelebration = false, className = '' }) => {
    const [animate, setAnimate] = useState(false);
    const [prevStreak, setPrevStreak] = useState(streak);
    useEffect(() => {
        if (streak > prevStreak) {
            setAnimate(true);
            setTimeout(() => setAnimate(false), 1000);
        }
        setPrevStreak(streak);
    }, [streak, prevStreak]);
    // Milestone detection
    const isMilestone = streak > 0 && (streak % 7 === 0 || streak % 10 === 0 || streak === 1);
    const shouldCelebrate = showCelebration && isMilestone;
    // Mode-aware styling
    const modeColors = {
        chill: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
        chaos: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
        wholesome: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
    };
    // Mode-aware messages
    const getMilestoneMessage = () => {
        if (streak === 1) {
            return {
                chill: "Nice start! ✨",
                chaos: "LET'S GO! 🚀",
                wholesome: "You're amazing! 💛"
            }[mode];
        }
        if (streak % 10 === 0) {
            return {
                chill: `${streak} days! You're doing great 🌟`,
                chaos: `${streak} DAYS! UNSTOPPABLE! 🔥`,
                wholesome: `${streak} days of kindness! So proud! 🌈`
            }[mode];
        }
        if (streak % 7 === 0) {
            return {
                chill: `${streak} days! Keep it flowing ✨`,
                chaos: `${streak} DAYS! ON FIRE! 🔥`,
                wholesome: `${streak} days! You're wonderful! 💚`
            }[mode];
        }
        return '';
    };
    return (_jsxs("div", { className: `text-center ${className}`, children: [_jsxs("div", { className: `inline-flex items-center gap-2 px-6 py-3 rounded-full transition-all ${modeColors[mode]} ${animate ? 'scale-110 animate-bounce' : ''}`, children: [_jsx("span", { className: "text-2xl", role: "img", "aria-label": "fire", children: "\uD83D\uDD25" }), _jsx("span", { className: `text-2xl font-bold ${animate ? 'animate-pulse' : ''}`, "aria-live": "polite", "aria-atomic": "true", children: streak }), _jsxs("span", { className: "text-gray-700 dark:text-gray-300", children: ["day", streak !== 1 ? 's' : '', " streak"] })] }), shouldCelebrate && (_jsxs("div", { className: "mt-4 animate-fadeIn", children: [_jsx("p", { className: "text-lg font-medium text-gray-900 dark:text-white", children: getMilestoneMessage() }), streak >= 7 && (_jsxs("div", { className: "flex justify-center gap-2 mt-2 text-2xl animate-bounce", children: [_jsx("span", { role: "img", "aria-label": "celebration", children: "\uD83C\uDF89" }), _jsx("span", { role: "img", "aria-label": "fire", children: "\uD83D\uDD25" }), _jsx("span", { role: "img", "aria-label": "star", children: "\u2B50" })] }))] }))] }));
};
