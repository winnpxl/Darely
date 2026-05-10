import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationService } from '../services/notificationService';
import { userService } from '../services/userService';
import { useAuthStore } from '../stores/authStore';
const vibeToMode = {
    focus: 'chill',
    chaos: 'chaos',
    mix: 'wholesome'
};
const modeColors = {
    focus: { primary: '#4ade80', secondary: '#22c55e' },
    chaos: { primary: '#f43f5e', secondary: '#e11d48' },
    mix: { primary: '#a78bfa', secondary: '#8b5cf6' }
};
export const OnboardingScreen = () => {
    const navigate = useNavigate();
    const { user, setUser } = useAuthStore();
    const [screen, setScreen] = useState('welcome');
    const [vibe, setVibe] = useState('mix');
    const [timePreference, setTimePreference] = useState('some');
    useEffect(() => {
        document.title = 'Darely | Welcome';
    }, []);
    useEffect(() => {
        const colors = modeColors[vibe];
        document.documentElement.style.setProperty('--mode-primary', colors.primary);
        document.documentElement.style.setProperty('--mode-secondary', colors.secondary);
    }, [vibe]);
    const title = useMemo(() => {
        if (screen === 'welcome')
            return "Bored? Let's fix that.";
        if (screen === 'vibe')
            return 'What kind of trouble are you looking for?';
        if (screen === 'time')
            return 'How much time do you have?';
        return "We'll send you a daily nudge.";
    }, [screen]);
    const startApp = async () => {
        try {
            const mode = vibeToMode[vibe];
            const updated = await userService.updatePreferences({ mode });
            setUser(updated);
        }
        catch {
            // keep onboarding unblocked if preference save fails
        }
        if (screen === 'notifications' && notificationService.isSupported()) {
            try {
                await notificationService.requestPermission();
            }
            catch {
                // ignore notification errors
            }
        }
        navigate('/');
    };
    return (_jsxs("div", { className: "darely-shell", children: [_jsx("h1", { className: "text-4xl font-bold leading-tight mb-3", children: title }), screen === 'welcome' && (_jsxs(_Fragment, { children: [_jsx("p", { className: "text-secondary text-lg mb-8", children: "Darely gives you small challenges to shake up your day." }), _jsx("button", { className: "darely-btn darely-btn-primary", onClick: () => setScreen('vibe'), children: "I'm in" })] })), screen === 'vibe' && (_jsxs(_Fragment, { children: [_jsx("p", { className: "text-secondary mb-6", children: "Pick your default mode. You can change this anytime." }), _jsx("div", { className: "grid gap-3 mb-6", children: [
                            { id: 'focus', emoji: '??', label: 'Make me better' },
                            { id: 'chaos', emoji: '??', label: 'Make life interesting' },
                            { id: 'mix', emoji: '??', label: 'Surprise me' }
                        ].map((option) => (_jsxs("button", { onClick: () => setVibe(option.id), className: `darely-option text-left ${vibe === option.id ? 'selected' : ''}`, children: [_jsx("div", { className: "text-2xl mb-1", children: option.emoji }), _jsx("div", { className: "font-semibold", children: option.label })] }, option.id))) }), _jsx("button", { className: "darely-btn darely-btn-primary", onClick: () => setScreen('time'), children: "Continue" })] })), screen === 'time' && (_jsxs(_Fragment, { children: [_jsx("p", { className: "text-secondary mb-6", children: "We'll tailor challenges to fit your schedule." }), _jsx("div", { className: "grid gap-3 mb-6", children: [
                            { id: 'quick', emoji: '?', label: 'Quick wins (under 5 mins)' },
                            { id: 'some', emoji: '??', label: "I've got some time" },
                            { id: 'any', emoji: '??', label: 'Anything goes' }
                        ].map((option) => (_jsxs("button", { onClick: () => setTimePreference(option.id), className: `darely-option text-left ${timePreference === option.id ? 'selected' : ''}`, children: [_jsx("div", { className: "text-2xl mb-1", children: option.emoji }), _jsx("div", { className: "font-semibold", children: option.label })] }, option.id))) }), _jsx("button", { className: "darely-btn darely-btn-primary", onClick: () => setScreen('notifications'), children: "Continue" })] })), screen === 'notifications' && (_jsxs("div", { className: "mt-20", children: [_jsx("p", { className: "text-secondary mb-6", children: "Not annoying. Promise." }), _jsx("button", { className: "darely-btn darely-btn-primary mb-3", onClick: startApp, children: "Allow" }), _jsx("button", { className: "darely-btn darely-btn-secondary", onClick: startApp, children: "Skip" })] }))] }));
};
