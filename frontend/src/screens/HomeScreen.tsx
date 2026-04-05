import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDareStore } from '../stores/dareStore';
import { useAuthStore } from '../stores/authStore';
import { ShareButton } from '../components/ShareButton';
import { OfflineIndicator, OfflineToast } from '../components/OfflineIndicator';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

export const HomeScreen: React.FC = () => {
  const { 
    currentDare, 
    isLoading, 
    isSpinning, 
    isCompleting, 
    error, 
    isOffline, 
    hasPendingSync,
    fetchTodaysDare, 
    spin, 
    complete,
    setOfflineStatus,
    syncPendingOperations
  } = useDareStore();
  const { user, setUser } = useAuthStore();
  const { isOnline, testConnectivity } = useNetworkStatus();
  const [showCelebration, setShowCelebration] = useState(false);
  const [newStreak, setNewStreak] = useState(0);
  const [spinAnimation, setSpinAnimation] = useState(false);

  useEffect(() => {
    document.title = 'Darely | Daily Challenges';
    fetchTodaysDare();
  }, [fetchTodaysDare]);

  // Sync offline status with network service
  useEffect(() => {
    setOfflineStatus(!isOnline);
  }, [isOnline, setOfflineStatus]);

  const handleSpin = async () => {
    try {
      setSpinAnimation(true);
      await spin();
      // Animation continues for a moment after spin completes for better UX
      setTimeout(() => setSpinAnimation(false), 500);
    } catch (error) {
      setSpinAnimation(false);
      // Error is handled by the store
    }
  };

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
          <p className="text-gray-900 dark:text-white mb-4">{error.userMessage}</p>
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
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Darely</h1>
            <OfflineIndicator />
            {hasPendingSync && isOnline && (
              <button
                onClick={syncPendingOperations}
                className="px-2 py-1 text-xs font-medium bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded-full hover:bg-yellow-200 dark:hover:bg-yellow-900/50 transition-colors"
              >
                Sync pending
              </button>
            )}
          </div>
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
                disabled={isSpinning || spinAnimation}
                className={`flex-1 min-h-[44px] px-6 py-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  spinAnimation ? 'animate-pulse' : ''
                }`}
              >
                {isSpinning || spinAnimation ? (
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
                    {isOffline ? 'Queuing...' : 'Completing...'}
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    ✓ Mark Complete
                    {isOffline && <span className="text-xs opacity-75">(offline)</span>}
                  </span>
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
        {showCelebration && currentDare && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fadeIn">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md text-center transform transition-all animate-bounce-in shadow-2xl">
              <div className="text-6xl mb-4 animate-bounce">🎉</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Dare Complete!
              </h3>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
                {newStreak === 1 ? (
                  "You've started your streak! Keep it going!"
                ) : newStreak >= 7 ? (
                  `Amazing! ${newStreak}-day streak! You're on fire! 🔥`
                ) : (
                  `${newStreak}-day streak! Keep it going!`
                )}
              </p>
              {newStreak >= 7 && (
                <div className="text-4xl animate-pulse mb-6">🔥</div>
              )}
              
              {/* Share button */}
              <div className="flex flex-col gap-3">
                <ShareButton
                  dareText={currentDare.text}
                  streak={newStreak}
                  mode={user?.currentMode || 'chill'}
                  isCompleted={true}
                  variant="primary"
                  className="w-full"
                  onShareComplete={(success, method) => {
                    if (success) {
                      console.log(`Shared via ${method}`);
                    }
                  }}
                />
                <button
                  onClick={() => setShowCelebration(false)}
                  className="min-h-[44px] px-6 py-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Offline toast */}
      <OfflineToast onRetry={testConnectivity} />
    </div>
  );
};
