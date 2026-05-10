import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationService } from '../services/notificationService';
import { userService } from '../services/userService';
import { useAuthStore } from '../stores/authStore';
import type { Mode } from '../types';

type Vibe = 'focus' | 'chaos' | 'mix';

const vibeToMode: Record<Vibe, Mode> = {
  focus: 'chill',
  chaos: 'chaos',
  mix: 'wholesome'
};

const modeColors: Record<Vibe, { primary: string; secondary: string }> = {
  focus: { primary: '#4ade80', secondary: '#22c55e' },
  chaos: { primary: '#f43f5e', secondary: '#e11d48' },
  mix: { primary: '#a78bfa', secondary: '#8b5cf6' }
};

export const OnboardingScreen: React.FC = () => {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  const [screen, setScreen] = useState<'welcome' | 'vibe' | 'time' | 'notifications'>('welcome');
  const [vibe, setVibe] = useState<Vibe>('mix');
  const [timePreference, setTimePreference] = useState<'quick' | 'some' | 'any'>('some');

  useEffect(() => {
    document.title = 'Darely | Welcome';
  }, []);

  useEffect(() => {
    const colors = modeColors[vibe];
    document.documentElement.style.setProperty('--mode-primary', colors.primary);
    document.documentElement.style.setProperty('--mode-secondary', colors.secondary);
  }, [vibe]);

  const title = useMemo(() => {
    if (screen === 'welcome') return "Bored? Let's fix that.";
    if (screen === 'vibe') return 'What kind of trouble are you looking for?';
    if (screen === 'time') return 'How much time do you have?';
    return "We'll send you a daily nudge.";
  }, [screen]);

  const startApp = async () => {
    try {
      const mode = vibeToMode[vibe];
      const updated = await userService.updatePreferences({ mode });
      setUser(updated);
    } catch {
      // Keep onboarding unblocked if preference save fails.
    }

    if (screen === 'notifications' && notificationService.isSupported()) {
      try {
        await notificationService.requestPermission();
      } catch {
        // Ignore notification errors.
      }
    }

    navigate('/');
  };

  return (
    <div className="darely-shell">
      <h1 className="text-4xl font-bold leading-tight mb-3">{title}</h1>

      {screen === 'welcome' && (
        <>
          <p className="text-secondary text-lg mb-8">Darely gives you small challenges to shake up your day.</p>
          <button className="darely-btn darely-btn-primary" onClick={() => setScreen('vibe')}>
            I'm in
          </button>
        </>
      )}

      {screen === 'vibe' && (
        <>
          <p className="text-secondary mb-6">Pick your default mode. You can change this anytime.</p>
          <div className="grid gap-3 mb-6">
            {[
              { id: 'focus', marker: 'F', label: 'Make me better' },
              { id: 'chaos', marker: 'C', label: 'Make life interesting' },
              { id: 'mix', marker: 'M', label: 'Surprise me' }
            ].map((option) => (
              <button
                key={option.id}
                onClick={() => setVibe(option.id as Vibe)}
                className={`darely-option text-left ${vibe === option.id ? 'selected' : ''}`}
              >
                <div className="text-2xl mb-1">{option.marker}</div>
                <div className="font-semibold">{option.label}</div>
              </button>
            ))}
          </div>
          <button className="darely-btn darely-btn-primary" onClick={() => setScreen('time')}>
            Continue
          </button>
        </>
      )}

      {screen === 'time' && (
        <>
          <p className="text-secondary mb-6">We'll tailor challenges to fit your schedule.</p>
          <div className="grid gap-3 mb-6">
            {[
              { id: 'quick', marker: 'Q', label: 'Quick wins (under 5 mins)' },
              { id: 'some', marker: 'S', label: "I've got some time" },
              { id: 'any', marker: 'A', label: 'Anything goes' }
            ].map((option) => (
              <button
                key={option.id}
                onClick={() => setTimePreference(option.id as 'quick' | 'some' | 'any')}
                className={`darely-option text-left ${timePreference === option.id ? 'selected' : ''}`}
              >
                <div className="text-2xl mb-1">{option.marker}</div>
                <div className="font-semibold">{option.label}</div>
              </button>
            ))}
          </div>
          <button className="darely-btn darely-btn-primary" onClick={() => setScreen('notifications')}>
            Continue
          </button>
        </>
      )}

      {screen === 'notifications' && (
        <div className="mt-20">
          <p className="text-secondary mb-6">Not annoying. Promise.</p>
          <button className="darely-btn darely-btn-primary mb-3" onClick={startApp}>
            Allow
          </button>
          <button className="darely-btn darely-btn-secondary" onClick={startApp}>
            Skip
          </button>
        </div>
      )}
    </div>
  );
};
