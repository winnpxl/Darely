import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { ModeSelector } from '../components/ModeSelector';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';
import { userService } from '../services/userService';
import type { Mode } from '../types';

export const SettingsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, setUser } = useAuthStore();
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Darely | Settings';
  }, []);

  const handleModeChange = async (newMode: Mode) => {
    if (!user) return;
    setIsUpdating(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const updatedUser = await userService.updatePreferences({ mode: newMode });
      setUser(updatedUser);
      setSuccessMessage(`Mode changed to ${newMode}.`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update mode');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleNotificationToggle = async () => {
    if (!user) return;
    setIsUpdating(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const updatedUser = await userService.updatePreferences({ notificationsEnabled: !user.notificationsEnabled });
      setUser(updatedUser);
      setSuccessMessage('Notification preferences updated.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update preferences');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      navigate('/signin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign out');
    }
  };

  if (!user) {
    return <div className="darely-shell flex items-center justify-center"><LoadingSpinner /></div>;
  }

  return (
    <div className="darely-shell">
      <button onClick={() => navigate('/')} className="darely-btn darely-btn-secondary mb-4">Back</button>

      {successMessage && <div className="mb-4 text-sm" style={{ color: 'var(--mode-primary)' }}>{successMessage}</div>}
      {error && <div className="mb-4"><ErrorMessage message={error} mode={user.currentMode} onRetry={() => setError(null)} /></div>}

      <div className="darely-option mb-4">
        <div className="text-secondary text-sm mb-1">Email</div>
        <div>{user.email}</div>
      </div>

      <div className="darely-option mb-4">
        <div className="text-secondary text-sm mb-3">Dare Mode</div>
        <ModeSelector currentMode={user.currentMode} onModeChange={handleModeChange} disabled={isUpdating} />
      </div>

      <div className="darely-option mb-4 flex items-center justify-between">
        <div>
          <div className="font-semibold">Daily Notifications</div>
          <div className="text-secondary text-sm">Get reminded to complete your daily dare</div>
        </div>
        <button
          onClick={handleNotificationToggle}
          disabled={isUpdating}
          className="relative inline-flex h-8 w-14 items-center rounded-full"
          style={{ background: user.notificationsEnabled ? 'var(--mode-primary)' : '#606060' }}
          role="switch"
          aria-checked={user.notificationsEnabled}
          aria-label="Toggle notifications"
        >
          <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${user.notificationsEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
        </button>
      </div>

      <Button onClick={handleSignOut} variant="primary" mode={user.currentMode} className="w-full">Sign Out</Button>
    </div>
  );
};
