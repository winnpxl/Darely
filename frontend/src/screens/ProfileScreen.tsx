import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { dareService } from '../services/dareService';

interface HistoryItem {
  id: string;
  dareText: string;
  completedAt: string;
  mode: string;
}

export const ProfileScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    document.title = 'Darely | Profile';
    void loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await dareService.getDareHistory(10, 0);
      setHistory((response.history as any[]).map(item => ({
        id: item.id,
        dareText: item.dareText || item.dare?.text || 'Completed dare',
        completedAt: item.completedAt,
        mode: item.mode
      })));
    } catch {
      setHistory([]);
    }
  };

  const chaosPct = Math.min(100, Math.max(0, Math.round(((history.filter(h => h.mode === 'chaos').length || 0) / Math.max(history.length, 1)) * 100)));

  return (
    <div className="darely-shell">
      <div className="text-center mb-8">
        <div className="w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl" style={{ background: 'linear-gradient(135deg, var(--mode-primary), var(--mode-secondary))' }}>
          {(user?.email?.[0] || 'S').toUpperCase()}
        </div>
        <h2 className="text-3xl font-bold mb-1">{user?.email?.split('@')[0] || 'Samuel'}</h2>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="darely-option text-center">
          <div className="text-3xl font-bold" style={{ color: 'var(--mode-primary)' }}>{user?.totalCompletions || 0}</div>
          <div className="text-secondary text-sm">Dares completed</div>
        </div>
        <div className="darely-option text-center">
          <div className="text-3xl font-bold" style={{ color: 'var(--mode-primary)' }}>{user?.longestStreak || 0}</div>
          <div className="text-secondary text-sm">Longest streak</div>
        </div>
      </div>

      <div className="darely-option mb-5">
        <div className="text-secondary text-sm mb-2">You're {chaosPct}% chaos this week.</div>
        <div className="h-2 rounded-full bg-[#1a1a1a] overflow-hidden">
          <div className="h-2" style={{ width: `${chaosPct}%`, background: 'linear-gradient(90deg, var(--focus-primary), var(--chaos-primary))' }}></div>
        </div>
      </div>

      <h3 className="text-xl font-bold mb-3">History</h3>
      <div className="grid gap-3 mb-8">
        {history.slice(0, 6).map((item) => (
          <div key={item.id} className="darely-option">
            <div className="font-semibold mb-1">{item.dareText}</div>
            <div className="text-tertiary text-sm">{item.completedAt ? new Date(item.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent'} • {item.mode}</div>
          </div>
        ))}
      </div>

      <button className="darely-btn darely-btn-secondary" onClick={() => navigate('/')}>Back Home</button>
    </div>
  );
};