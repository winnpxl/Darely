import { Trophy, Flame } from 'kubai-icons-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDareStore } from '../stores/dareStore';
import { useAuthStore } from '../stores/authStore';
import { ShareButton } from '../components/ShareButton';
import type { Mode } from '../types';

const modeToVibeLabel: Record<Mode, string> = {
  chill: 'Focus',
  chaos: 'Chaos',
  wholesome: 'Mix'
};

export const ChallengeDetailScreen: React.FC = () => {
  const navigate = useNavigate();
  const { currentDare, isCompleting, fetchTodaysDare, complete } = useDareStore();
  const { user, setUser } = useAuthStore();
  const [phase, setPhase] = useState<'preview'|'active'|'done'>('preview');
  const [checked, setChecked] = useState<boolean[]>([false, false, false]);
  const [newStreak, setNewStreak] = useState(0);

  useEffect(() => {
    document.title = 'Darely | Challenge';
    if (!currentDare) fetchTodaysDare();
  }, [currentDare, fetchTodaysDare]);

  const mode = user?.currentMode || 'wholesome';

  const shareText = useMemo(() => {
    if (!currentDare) return '';
    return `I just completed a Darely challenge: '${currentDare.text}' — ${newStreak || user?.currentStreak || 0}-day streak`;
  }, [currentDare, newStreak, user?.currentStreak]);

  const handleComplete = async () => {
    if (!currentDare || !user) return;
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

  if (!currentDare) return <div className="darely-shell"><p className="text-secondary">Loading challenge...</p></div>;

  return (
    <div className="darely-shell">
      {phase === 'preview' && (
        <div className="mt-16">
          <div className="darely-card text-center mb-6">
            <div className="text-3xl font-bold leading-snug mb-3">{currentDare.text}</div>
            <div className="text-secondary">It sounds small, but it changes how people see you.</div>
          </div>
          <button className="darely-btn darely-btn-primary mb-3" onClick={() => setPhase('active')}>Start</button>
          <button className="darely-btn darely-btn-secondary" onClick={() => navigate('/')}>Maybe later</button>
        </div>
      )}

      {phase === 'active' && (
        <div className="mt-8">
          <h2 className="text-3xl font-bold mb-4">Your challenge</h2>
          <div className="grid gap-3 mb-6">
            {['Start now', 'Stay present while doing it', 'Wrap up and reflect'].map((item, idx) => (
              <button key={item} className="darely-option flex items-center gap-3" onClick={() => setChecked(prev => prev.map((v, i) => i === idx ? !v : v))}>
                <span className={`w-6 h-6 rounded-full border-2 inline-block ${checked[idx] ? 'bg-[var(--mode-primary)] border-[var(--mode-primary)]' : 'border-[#606060]'}`}></span>
                <span>{item}</span>
              </button>
            ))}
          </div>
          <button className="darely-btn darely-btn-primary" onClick={handleComplete} disabled={isCompleting}>{isCompleting ? 'Completing...' : 'Done'}</button>
        </div>
      )}

      {phase === 'done' && (
        <div className="mt-10">
          <div className="text-center mb-6">
            <div className="mb-3"><Trophy size={64} className="inline-block align-middle shrink-0" aria-hidden="true" /></div>
            <div className="text-3xl font-bold mb-2">You did it. Not bad.</div>
            <div className="text-xl font-semibold" style={{ color: 'var(--mode-primary)' }}><Flame size={24} className="inline-block align-middle shrink-0" aria-hidden="true" /> {newStreak} day streak</div>
          </div>

          <div className="darely-card mb-5" style={{ borderLeft: '4px solid var(--mode-primary)' }}>
            <div className="mb-4">{shareText}</div>
            <ShareButton dareText={currentDare.text} streak={newStreak} mode={mode} isCompleted={true} variant="primary" className="w-full" />
          </div>

          <button className="darely-btn darely-btn-secondary mb-3" onClick={() => navigate('/')}>Run it again</button>
          <button className="darely-btn" style={{ background: 'transparent', color: 'var(--text-secondary)' }} onClick={() => navigate('/')}>I'm good</button>
          <div className="text-center text-secondary mt-4 text-sm">Mode: {modeToVibeLabel[mode]}</div>
        </div>
      )}
    </div>
  );
};