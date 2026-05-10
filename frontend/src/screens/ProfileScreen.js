import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { dareService } from '../services/dareService';
export const ProfileScreen = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [history, setHistory] = useState([]);
    useEffect(() => {
        document.title = 'Darely | Profile';
        void loadHistory();
    }, []);
    const loadHistory = async () => {
        try {
            const response = await dareService.getDareHistory(10, 0);
            setHistory(response.history.map(item => ({
                id: item.id,
                dareText: item.dareText || item.dare?.text || 'Completed dare',
                completedAt: item.completedAt,
                mode: item.mode
            })));
        }
        catch {
            setHistory([]);
        }
    };
    const chaosPct = Math.min(100, Math.max(0, Math.round(((history.filter(h => h.mode === 'chaos').length || 0) / Math.max(history.length, 1)) * 100)));
    return (_jsxs("div", { className: "darely-shell", children: [_jsxs("div", { className: "text-center mb-8", children: [_jsx("div", { className: "w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl", style: { background: 'linear-gradient(135deg, var(--mode-primary), var(--mode-secondary))' }, children: (user?.email?.[0] || 'S').toUpperCase() }), _jsx("h2", { className: "text-3xl font-bold mb-1", children: user?.email?.split('@')[0] || 'Samuel' })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 mb-5", children: [_jsxs("div", { className: "darely-option text-center", children: [_jsx("div", { className: "text-3xl font-bold", style: { color: 'var(--mode-primary)' }, children: user?.totalCompletions || 0 }), _jsx("div", { className: "text-secondary text-sm", children: "Dares completed" })] }), _jsxs("div", { className: "darely-option text-center", children: [_jsx("div", { className: "text-3xl font-bold", style: { color: 'var(--mode-primary)' }, children: user?.longestStreak || 0 }), _jsx("div", { className: "text-secondary text-sm", children: "Longest streak" })] })] }), _jsxs("div", { className: "darely-option mb-5", children: [_jsxs("div", { className: "text-secondary text-sm mb-2", children: ["You're ", chaosPct, "% chaos this week."] }), _jsx("div", { className: "h-2 rounded-full bg-[#1a1a1a] overflow-hidden", children: _jsx("div", { className: "h-2", style: { width: `${chaosPct}%`, background: 'linear-gradient(90deg, var(--focus-primary), var(--chaos-primary))' } }) })] }), _jsx("h3", { className: "text-xl font-bold mb-3", children: "History" }), _jsx("div", { className: "grid gap-3 mb-8", children: history.slice(0, 6).map((item) => (_jsxs("div", { className: "darely-option", children: [_jsx("div", { className: "font-semibold mb-1", children: item.dareText }), _jsxs("div", { className: "text-tertiary text-sm", children: [item.completedAt ? new Date(item.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent', " \uFFFD ", item.mode] })] }, item.id))) }), _jsx("button", { className: "darely-btn darely-btn-secondary", onClick: () => navigate('/'), children: "Back Home" })] }));
};
