import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDareStore } from '../stores/dareStore';
import { useAuthStore } from '../stores/authStore';

export const HomeScreen: React.FC = () => {
  const { currentDare, isLoading, isSpinning, isCompleting, error, fetchTodaysDare, spin, complete } = useDareStore();
  const { user } = useAuthStore();
  const [showCelebration, setShowCelebration] = useState(false);
  const [newStreak, setNewStreak] = useState(0);

  useEffect(() => {
    fetchTodaysDare();
  }, [fetchTodaysDare]);

  const handleSpin = async () => {
    await spin();
  };

  const handleComplete = async () => {
    if (!currentDare) return;
    
    try {
      const result = await complete(currentDare.id);
      setNewStreak(result.streak);
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3000);
    } catch (error) {
      // Error is handled by the store
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your dare...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="text-4xl mb-4">😕</div>
          <p className="text-gray-900 dark:text-white mb-4">{error}</p>
          <button
            onClick={() => fetchTodaysDare()}
            className="min-h-[44px] px-6 py-3 rounded-lg bg-blue-600 dark:bg-blue-500 text-white font-medium hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Darely</h1>
          <div className="flex gap-2">
            <Link
              to="/profile"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <span className="text-2xl">👤</span>
            </Link>
            <Link
              to="/settings"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <span className="text-2xl">⚙️</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Streak display */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
            <span className="text-2xl">🔥</span>
            <span className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {user?.currentStreak || 0}
            </span>
            <span className="text-gray-700 dark:text-gray-300">day streak</span>
          </div>
        </div>

        {/* Mode indicator */}
        <div className="text-center mb-6">
          <span className="inline-block px-4 py-2 rounded-full text-sm font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 capitalize">
            {user?.currentMode || 'chill'} mode
          </span>
        </div>

        {/* Dare card */}
        {currentDare && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 mb-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                Today's Dare
              </h2>
              <p className="text-xl text-gray-700 dark:text-gray-300 leading-relaxed">
                {currentDare.text}
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleSpin}
                disabled={isSpinning}
                className="flex-1 min-h-[44px] px-6 py-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSpinning ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-700 dark:border-gray-300"></div>
                    Spinning...
                  </span>
                ) : (
                  '🎲 Spin for New Dare'
                )}
              </button>
              <button
                onClick={handleComplete}
                disabled={isCompleting}
                className="flex-1 min-h-[44px] px-6 py-3 rounded-lg bg-green-600 dark:bg-green-500 text-white font-medium hover:bg-green-700 dark:hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isCompleting ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Completing...
                  </span>
                ) : (
                  '✓ Mark Complete'
                )}
              </button>
            </div>

            {/* View details link */}
            {currentDare.detailText && (
              <div className="text-center mt-4">
                <Link
                  to="/challenge"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View full details →
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Celebration overlay */}
        {showCelebration && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md text-center animate-bounce">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Dare Complete!
              </h3>
              <p className="text-lg text-gray-600 dark:text-gray-300">
                {newStreak}-day streak! Keep it going!
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
