import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDareStore } from '../stores/dareStore';
import { useAuthStore } from '../stores/authStore';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';
import { ShareButton } from '../components/ShareButton';

export const ChallengeDetailScreen: React.FC = () => {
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
    if (!currentDare || !user) return;
    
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
    } catch (error) {
      // Error is handled by the store
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <ErrorMessage message={error.userMessage} onRetry={() => fetchTodaysDare()} />
        </div>
      </div>
    );
  }

  if (!currentDare) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-4">No dare available</p>
          <Button onClick={handleBack} mode={user?.currentMode || 'chill'}>
            Go Back
          </Button>
        </div>
      </div>
    );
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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header with back button */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={handleBack}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Go back"
          >
            <span className="text-2xl">←</span>
          </button>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Challenge Details</h1>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Mode indicator */}
        <div className="text-center mb-6">
          <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${personality.bgColor} ${personality.accentColor} capitalize`}>
            <span>{personality.emoji}</span>
            <span>{mode} mode</span>
          </span>
        </div>

        {/* Dare card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 mb-6">
          {/* Main dare text */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Your Dare
            </h2>
            <p className="text-xl text-gray-700 dark:text-gray-300 leading-relaxed">
              {currentDare.text}
            </p>
          </div>

          {/* Detail text */}
          {currentDare.detailText && (
            <div className={`${personality.bgColor} rounded-xl p-6 mb-8`}>
              <h3 className={`text-lg font-semibold ${personality.accentColor} mb-3`}>
                More Details
              </h3>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                {currentDare.detailText}
              </p>
            </div>
          )}

          {/* Completion and share buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={handleComplete}
              disabled={isCompleting}
              loading={isCompleting}
              mode={mode}
              variant="primary"
              className="flex-1 sm:flex-none min-w-[200px]"
            >
              {isCompleting ? 'Completing...' : '✓ Mark Complete'}
            </Button>
            <ShareButton
              dareText={currentDare.text}
              streak={user?.currentStreak || 0}
              mode={mode}
              isCompleted={false}
              variant="secondary"
              className="flex-1 sm:flex-none min-w-[200px]"
            />
          </div>
        </div>

        {/* Additional info */}
        <div className="text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Complete this dare to keep your streak going!</p>
        </div>
      </div>

      {/* Celebration overlay */}
      {showCelebration && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md text-center transform transition-all animate-bounce-in shadow-2xl">
            <div className="text-6xl mb-4 animate-bounce">🎉</div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Dare Complete!
            </h3>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-4">
              {newStreak === 1 ? (
                "You've started your streak! Keep it going!"
              ) : newStreak >= 7 ? (
                `Amazing! ${newStreak}-day streak! You're on fire! 🔥`
              ) : (
                `${newStreak}-day streak! Keep it going!`
              )}
            </p>
            {newStreak >= 7 && (
              <div className="text-4xl animate-pulse">🔥</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
