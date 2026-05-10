import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDareStore } from '../stores/dareStore';
import { useAuthStore } from '../stores/authStore';
import { ShareButton } from '../components/ShareButton';
const modeToVibeLabel = {
    chill: 'Focus',
    chaos: 'Chaos',
    wholesome: 'Mix'
};
export const ChallengeDetailScreen = () => {
    const navigate = useNavigate();
    const { currentDare, isCompleting, fetchTodaysDare, complete } = useDareStore();
    const { user, setUser } = useAuthStore();
    const [phase, setPhase] = useState('preview');
    const [checked, setChecked] = useState([false, false, false]);
    const [newStreak, setNewStreak] = useState(0);
    useEffect(() => {
        document.title = 'Darely | Challenge';
        if (!currentDare)
            fetchTodaysDare();
    }, [currentDare, fetchTodaysDare]);
    const mode = user?.currentMode || 'wholesome';
    const shareText = useMemo(() => {
        if (!currentDare)
            return '';
        return `I just completed a Darely challenge: '${currentDare.text}' ?? ${newStreak || user?.currentStreak || 0}-day streak`;
    }, [currentDare, newStreak, user?.currentStreak]);
    const handleComplete = async () => {
        if (!currentDare || !user)
            return;
        const result = await complete(currentDare.id);
        setUser({
            ...user,
            currentStreak: result.streak,
            longestStreak: result.longestStreak || user.longestStreak,
            totalCompletions: user.totalCompletions + 1,
            lastActiveDate: new Date().toISOString().split('T')[0]
        });
        setNewStreak(result.streak);
        setPhase('done');
    };
    if (!currentDare)
        return _jsx("div", { className: "darely-shell", children: _jsx("p", { className: "text-secondary", children: "Loading challenge..." }) });
    return (_jsxs("div", { className: "darely-shell", children: [phase === 'preview' && (_jsxs("div", { className: "mt-16", children: [_jsxs("div", { className: "darely-card text-center mb-6", children: [_jsx("div", { className: "text-3xl font-bold leading-snug mb-3", children: currentDare.text }), _jsx("div", { className: "text-secondary", children: "It sounds small, but it changes how people see you." })] }), _jsx("button", { className: "darely-btn darely-btn-primary mb-3", onClick: () => setPhase('active'), children: "Start" }), _jsx("button", { className: "darely-btn darely-btn-secondary", onClick: () => navigate('/'), children: "Maybe later" })] })), phase === 'active' && (_jsxs("div", { className: "mt-8", children: [_jsx("h2", { className: "text-3xl font-bold mb-4", children: "Your challenge" }), _jsx("div", { className: "grid gap-3 mb-6", children: ['Start now', 'Stay present while doing it', 'Wrap up and reflect'].map((item, idx) => (_jsxs("button", { className: "darely-option flex items-center gap-3", onClick: () => setChecked(prev => prev.map((v, i) => i === idx ? !v : v)), children: [_jsx("span", { className: `w-6 h-6 rounded-full border-2 inline-block ${checked[idx] ? 'bg-[var(--mode-primary)] border-[var(--mode-primary)]' : 'border-[#606060]'}` }), _jsx("span", { children: item })] }, item))) }), _jsx("button", { className: "darely-btn darely-btn-primary", onClick: handleComplete, disabled: isCompleting, children: isCompleting ? 'Completing...' : 'Done' })] })), phase === 'done' && (_jsxs("div", { className: "mt-10", children: [_jsxs("div", { className: "text-center mb-6", children: [_jsx("div", { className: "text-7xl mb-3", children: "??" }), _jsx("div", { className: "text-3xl font-bold mb-2", children: "You did it. Not bad." }), _jsxs("div", { className: "text-xl font-semibold", style: { color: 'var(--mode-primary)' }, children: ["?? ", newStreak, " day streak"] })] }), _jsxs("div", { className: "darely-card mb-5", style: { borderLeft: '4px solid var(--mode-primary)' }, children: [_jsx("div", { className: "mb-4", children: shareText }), _jsx(ShareButton, { dareText: currentDare.text, streak: newStreak, mode: mode, isCompleted: true, variant: "primary", className: "w-full" })] }), _jsx("button", { className: "darely-btn darely-btn-secondary mb-3", onClick: () => navigate('/'), children: "Run it again" }), _jsx("button", { className: "darely-btn", style: { background: 'transparent', color: 'var(--text-secondary)' }, onClick: () => navigate('/'), children: "I'm good" }), _jsxs("div", { className: "text-center text-secondary mt-4 text-sm", children: ["Mode: ", modeToVibeLabel[mode]] })] }))] }));
};
