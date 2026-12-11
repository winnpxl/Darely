import { Hand, Flame, Shuffle, Home, User } from 'kubai-icons-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDareStore } from '../stores/dareStore';
import { useAuthStore } from '../stores/authStore';
import { userService } from '../services/userService';
import type { Mode } from '../types';

type Vibe = 'focus' | 'chaos' | 'mix';
const vibeToMode: Record<Vibe, Mode> = { focus: 'chill', chaos: 'chaos', mix: 'wholesome' };
const modeToVibe: Record<Mode, Vibe> = { chill: 'focus', chaos: 'chaos', wholesome: 'mix' };
const modeColors: Record<Vibe, { primary: string; secondary: string }> = {
  focus: { primary: '#4ade80', secondary: '#22c55e' },
  chaos: { primary: '#f43f5e', secondary: '#e11d48' },
  mix: { primary: '#a78bfa', secondary: '#8b5cf6' }
};

export const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { currentDare, isLoading, isSpinning, error, fetchTodaysDare, spin } = useDareStore();
  const { user, setUser } = useAuthStore();
  const [vibe, setVibe] = useState<Vibe>('mix');

  useEffect(() => {
    document.title = 'Darely';
    fetchTodaysDare();
  }, [fetchTodaysDare]);

  useEffect(() => {
    if (user?.currentMode) setVibe(modeToVibe[user.currentMode]);
  }, [user?.currentMode]);

  useEffect(() => {
    const colors = modeColors[vibe];
    document.documentElement.style.setProperty('--mode-primary', colors.primary);
    document.documentElement.style.setProperty('--mode-secondary', colors.secondary);
  }, [vibe]);

  const handleModeChange = async (nextVibe: Vibe) => {
    setVibe(nextVibe);
    const mode = vibeToMode[nextVibe];
    if (!user) return;
    try {
      const updated = await userService.updatePreferences({ mode });
      setUser(updated);
      await fetchTodaysDare();
    } catch {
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
    if (vibe === 'chaos') return "You've been a little chaotic lately";
    if (vibe === 'focus') return 'Locked in. Keep that energy.';
    return 'Balanced mode. Unexpected wins ahead.';
  }, [vibe]);

  if (isLoading) return <div className="darely-shell"><p className="text-secondary">Loading your dare...</p></div>;
  if (error) return <div className="darely-shell"><p>{error.userMessage}</p></div>;

  return (
    <div className="darely-shell">
      <div className="mb-8">
        <div className="text-2xl font-semibold mb-1">Hey {user?.email?.split('@')[0] || 'there'} <Hand size={24} className="inline-block align-middle shrink-0" aria-hidden="true" /></div>
        <div className="text-secondary mb-3">Ready for today?</div>
        <div className="inline-flex items-center gap-2 bg-[#141414] rounded-full px-4 py-2">
          <Flame size={20} className="inline-block align-middle shrink-0" aria-hidden="true" />
          <span className="font-bold">{user?.currentStreak || 0}</span>
          <span className="text-secondary text-sm">days. Don't break it.</span>
        </div>
      </div>

      {currentDare && (
        <div className="darely-card mb-5">
          <div className="text-xs uppercase tracking-widest text-tertiary mb-2">Today's Dare</div>
          <div className="text-2xl font-semibold leading-snug mb-4">{currentDare.text}</div>
          <div className="flex gap-2 mb-4">
            <span className="px-3 py-1 rounded-full text-xs bg-white/10">{vibe.toUpperCase()}</span>
            <span className="px-3 py-1 rounded-full text-xs bg-white/10">Daily</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button className="darely-btn darely-btn-primary" onClick={() => navigate('/challenge')}>Let's do this</button>
            <button className="darely-btn darely-btn-secondary" onClick={handleSkip} disabled={isSpinning}>Not today</button>
          </div>
        </div>
      )}

      <div className="bg-[#141414] rounded-full p-1 flex gap-1 mb-5">
        {(['focus', 'chaos', 'mix'] as Vibe[]).map((option) => (
          <button key={option} onClick={() => handleModeChange(option)} className={`flex-1 py-2 rounded-full font-semibold ${vibe === option ? 'text-black' : 'text-secondary'}`} style={vibe === option ? { background: 'var(--mode-primary)' } : undefined}>
            {option[0].toUpperCase() + option.slice(1)}
          </button>
        ))}
      </div>

      <button className="w-full rounded-2xl p-5 border-2 border-dashed font-semibold mb-4" style={{ borderColor: 'var(--mode-primary)', background: '#141414' }} onClick={handleSpin} disabled={isSpinning}>
        {isSpinning ? 'Spinning...' : <><Shuffle size={20} className="inline-block align-middle shrink-0" aria-hidden="true" /> Give me something</>}
      </button>

      <div className="text-secondary text-center text-sm italic">{insight}</div>

      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-3 bg-[#141414] border-t border-[#1a1a1a] flex justify-around">
        <button aria-label="Home" aria-current="page" className="text-xl p-2" style={{ color: 'var(--mode-primary)' }}><Home size={24} className="inline-block align-middle shrink-0" aria-hidden="true" /></button>
        <button aria-label="Profile" className="text-xl p-2 text-tertiary" onClick={() => navigate('/profile')}><User size={24} className="inline-block align-middle shrink-0" aria-hidden="true" /></button>
      </div>
    </div>
  );
};