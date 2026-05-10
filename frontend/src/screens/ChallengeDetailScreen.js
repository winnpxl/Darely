import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDareStore } from '../stores/dareStore';
import { useAuthStore } from '../stores/authStore';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';
import { ShareButton } from '../components/ShareButton';
export const ChallengeDetailScreen = () => {
    const navigate = useNavigate();
    const { currentDare, isLoading, isCompleting, error, fetchTodaysDare, complete } = useDareStore();
    const { user, setUser } = useAuthStore();
    const [showCelebration, setShowCelebration] = useState(false);
    const [newStreak, setNewStreak] = useState(0);
    useEffect(() => {
        document.title = 'Darely | Daily Dare';
        if (!currentDare) {
            fetchTodaysDare();
        }
    }, [currentDare, fetchTodaysDare]);
    const handleComplete = async () => {
        if (!currentDare || !user)
            return;
        try {
            const result = await complete(currentDare.id);
            // Update user state with new streak values
            setUser({
                ...user,
                currentStreak: result.streak,
                longestStreak: result.longestStreak || user.longestStreak,
                totalCompletions: user.totalCompletions + 1,
                lastActiveDate: new Date().toISOString().split('T')[0]
            });
            setNewStreak(result.streak);
            setShowCelebration(true);
            // Navigate back to home after celebration
            setTimeout(() => {
                setShowCelebration(false);
                navigate('/');
            }, 3000);
        }
        catch (error) {
            // Error is handled by the store
        }
    };
    const handleBack = () => {
        navigate('/');
    };
    if (isLoading) {
        return (_jsx("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center", children: _jsx(LoadingSpinner, {}) }));
    }
    if (error) {
        return (_jsx("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4", children: _jsx("div", { className: "max-w-md w-full", children: _jsx(ErrorMessage, { message: error.userMessage, onRetry: () => fetchTodaysDare() }) }) }));
    }
    if (!currentDare) {
        return (_jsx("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4", children: _jsxs("div", { className: "text-center", children: [_jsx("p", { className: "text-gray-600 dark:text-gray-400 mb-4", children: "No dare available" }), _jsx(Button, { onClick: handleBack, mode: user?.currentMode || 'chill', children: "Go Back" })] }) }));
    }
    const mode = user?.currentMode || 'chill';
    // Mode-specific personality for the screen
    const modePersonality = {
        chill: {
            emoji: '✨',
            bgColor: 'bg-blue-50 dark:bg-blue-900/10',
            accentColor: 'text-blue-600 dark:text-blue-400'
        },
        chaos: {
            emoji: '🔥',
            bgColor: 'bg-amber-50 dark:bg-amber-900/10',
            accentColor: 'text-amber-600 dark:text-amber-400'
        },
        wholesome: {
            emoji: '💛',
            bgColor: 'bg-emerald-50 dark:bg-emerald-900/10',
            accentColor: 'text-emerald-600 dark:text-emerald-400'
        }
    };
    const personality = modePersonality[mode];
    return (_jsxs("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-900", children: [_jsx("div", { className: "bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700", children: _jsxs("div", { className: "max-w-4xl mx-auto px-4 py-4 flex items-center gap-4", children: [_jsx("button", { onClick: handleBack, className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors", "aria-label": "Go back", children: _jsx("span", { className: "text-2xl", children: "\u2190" }) }), _jsx("h1", { className: "text-xl font-bold text-gray-900 dark:text-white", children: "Challenge Details" })] }) }), _jsxs("div", { className: "max-w-4xl mx-auto px-4 py-8", children: [_jsx("div", { className: "text-center mb-6", children: _jsxs("span", { className: `inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${personality.bgColor} ${personality.accentColor} capitalize`, children: [_jsx("span", { children: personality.emoji }), _jsxs("span", { children: [mode, " mode"] })] }) }), _jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 mb-6", children: [_jsxs("div", { className: "mb-8", children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900 dark:text-white mb-4", children: "Your Dare" }), _jsx("p", { className: "text-xl text-gray-700 dark:text-gray-300 leading-relaxed", children: currentDare.text })] }), currentDare.detailText && (_jsxs("div", { className: `${personality.bgColor} rounded-xl p-6 mb-8`, children: [_jsx("h3", { className: `text-lg font-semibold ${personality.accentColor} mb-3`, children: "More Details" }), _jsx("p", { className: "text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line", children: currentDare.detailText })] })), _jsxs("div", { className: "flex flex-col sm:flex-row gap-4 justify-center", children: [_jsx(Button, { onClick: handleComplete, disabled: isCompleting, loading: isCompleting, mode: mode, variant: "primary", className: "flex-1 sm:flex-none min-w-[200px]", children: isCompleting ? 'Completing...' : '✓ Mark Complete' }), _jsx(ShareButton, { dareText: currentDare.text, streak: user?.currentStreak || 0, mode: mode, isCompleted: false, variant: "secondary", className: "flex-1 sm:flex-none min-w-[200px]" })] })] }), _jsx("div", { className: "text-center text-sm text-gray-500 dark:text-gray-400", children: _jsx("p", { children: "Complete this dare to keep your streak going!" }) })] }), showCelebration && (_jsx("div", { className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fadeIn", children: _jsxs("div", { className: "bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md text-center transform transition-all animate-bounce-in shadow-2xl", children: [_jsx("div", { className: "text-6xl mb-4 animate-bounce", children: "\uD83C\uDF89" }), _jsx("h3", { className: "text-2xl font-bold text-gray-900 dark:text-white mb-2", children: "Dare Complete!" }), _jsx("p", { className: "text-lg text-gray-600 dark:text-gray-300 mb-4", children: newStreak === 1 ? ("You've started your streak! Keep it going!") : newStreak >= 7 ? (`Amazing! ${newStreak}-day streak! You're on fire! 🔥`) : (`${newStreak}-day streak! Keep it going!`) }), newStreak >= 7 && (_jsx("div", { className: "text-4xl animate-pulse", children: "\uD83D\uDD25" }))] }) }))] }));
};
