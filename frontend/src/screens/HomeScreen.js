import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDareStore } from '../stores/dareStore';
import { useAuthStore } from '../stores/authStore';
import { userService } from '../services/userService';
const vibeToMode = { focus: 'chill', chaos: 'chaos', mix: 'wholesome' };
const modeToVibe = { chill: 'focus', chaos: 'chaos', wholesome: 'mix' };
const modeColors = {
    focus: { primary: '#4ade80', secondary: '#22c55e' },
    chaos: { primary: '#f43f5e', secondary: '#e11d48' },
    mix: { primary: '#a78bfa', secondary: '#8b5cf6' }
};
export const HomeScreen = () => {
    const navigate = useNavigate();
    const { currentDare, isLoading, isSpinning, error, fetchTodaysDare, spin } = useDareStore();
    const { user, setUser } = useAuthStore();
    const [vibe, setVibe] = useState('mix');
    useEffect(() => {
        document.title = 'Darely';
        fetchTodaysDare();
    }, [fetchTodaysDare]);
    useEffect(() => {
        if (user?.currentMode)
            setVibe(modeToVibe[user.currentMode]);
    }, [user?.currentMode]);
    useEffect(() => {
        const colors = modeColors[vibe];
        document.documentElement.style.setProperty('--mode-primary', colors.primary);
        document.documentElement.style.setProperty('--mode-secondary', colors.secondary);
    }, [vibe]);
    const handleModeChange = async (nextVibe) => {
        setVibe(nextVibe);
        const mode = vibeToMode[nextVibe];
        if (!user)
            return;
        try {
            const updated = await userService.updatePreferences({ mode });
            setUser(updated);
            await fetchTodaysDare();
        }
        catch {
            // leave current UI state; existing dare still usable
        }
    };
    const handleSpin = async () => {
        await spin();
    };
    const handleSkip = async () => {
        await spin();
    };
    const insight = useMemo(() => {
        if (vibe === 'chaos')
            return "You've been a little chaotic lately";
        if (vibe === 'focus')
            return 'Locked in. Keep that energy.';
        return 'Balanced mode. Unexpected wins ahead.';
    }, [vibe]);
    if (isLoading)
        return _jsx("div", { className: "darely-shell", children: _jsx("p", { className: "text-secondary", children: "Loading your dare..." }) });
    if (error)
        return _jsx("div", { className: "darely-shell", children: _jsx("p", { children: error.userMessage }) });
    return (_jsxs("div", { className: "darely-shell", children: [_jsxs("div", { className: "mb-8", children: [_jsxs("div", { className: "text-2xl font-semibold mb-1", children: ["Hey ", user?.email?.split('@')[0] || 'there', " ??"] }), _jsx("div", { className: "text-secondary mb-3", children: "Ready for today?" }), _jsxs("div", { className: "inline-flex items-center gap-2 bg-[#141414] rounded-full px-4 py-2", children: [_jsx("span", { children: "??" }), _jsx("span", { className: "font-bold", children: user?.currentStreak || 0 }), _jsx("span", { className: "text-secondary text-sm", children: "days. Don't break it." })] })] }), currentDare && (_jsxs("div", { className: "darely-card mb-5", children: [_jsx("div", { className: "text-xs uppercase tracking-widest text-tertiary mb-2", children: "Today's Dare" }), _jsx("div", { className: "text-2xl font-semibold leading-snug mb-4", children: currentDare.text }), _jsxs("div", { className: "flex gap-2 mb-4", children: [_jsx("span", { className: "px-3 py-1 rounded-full text-xs bg-white/10", children: vibe.toUpperCase() }), _jsx("span", { className: "px-3 py-1 rounded-full text-xs bg-white/10", children: "Daily" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsx("button", { className: "darely-btn darely-btn-primary", onClick: () => navigate('/challenge'), children: "Let's do this" }), _jsx("button", { className: "darely-btn darely-btn-secondary", onClick: handleSkip, disabled: isSpinning, children: "Not today" })] })] })), _jsx("div", { className: "bg-[#141414] rounded-full p-1 flex gap-1 mb-5", children: ['focus', 'chaos', 'mix'].map((option) => (_jsx("button", { onClick: () => handleModeChange(option), className: `flex-1 py-2 rounded-full font-semibold ${vibe === option ? 'text-black' : 'text-secondary'}`, style: vibe === option ? { background: 'var(--mode-primary)' } : undefined, children: option[0].toUpperCase() + option.slice(1) }, option))) }), _jsx("button", { className: "w-full rounded-2xl p-5 border-2 border-dashed font-semibold mb-4", style: { borderColor: 'var(--mode-primary)', background: '#141414' }, onClick: handleSpin, disabled: isSpinning, children: isSpinning ? 'Spinning...' : '?? Give me something' }), _jsx("div", { className: "text-secondary text-center text-sm italic", children: insight }), _jsxs("div", { className: "fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-3 bg-[#141414] border-t border-[#1a1a1a] flex justify-around", children: [_jsx("button", { className: "text-xl p-2", style: { color: 'var(--mode-primary)' }, children: "??" }), _jsx("button", { className: "text-xl p-2 text-tertiary", onClick: () => navigate('/profile'), children: "??" })] })] }));
};
