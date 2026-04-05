import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { dareService } from '../services/dareService';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';

interface HistoryItem {
  id: string;
  dareId: string;
  dareText: string;
  category: string | null;
  assignedDate: string;
  completedAt: string;
  mode: string;
}

export const ProfileScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const limit = 10;

  useEffect(() => {
    document.title = 'Darely | Profile';
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dareService.getDareHistory(limit, 0);
      setHistory(response.history as unknown as HistoryItem[]);
      setTotal(response.total);
      setOffset(limit);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const loadMore = async () => {
    try {
      setLoadingMore(true);
      setError(null);
      const response = await dareService.getDareHistory(limit, offset);
      setHistory([...history, ...(response.history as unknown as HistoryItem[])]);
      setOffset(offset + limit);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load more');
    } finally {
      setLoadingMore(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getModeEmoji = (mode: string) => {
    switch (mode) {
      case 'chill': return '😌';
      case 'chaos': return '🔥';
      case 'wholesome': return '💛';
      default: return '✨';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Back to home"
            >
              <span className="text-2xl">←</span>
            </Link>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Profile</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Stats Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
            Your Stats
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Current Streak */}
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
              <div className="text-4xl mb-2">🔥</div>
              <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-1">
                {user?.currentStreak || 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Current Streak
              </div>
            </div>

            {/* Longest Streak */}
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
              <div className="text-4xl mb-2">⭐</div>
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                {user?.longestStreak || 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Longest Streak
              </div>
            </div>

            {/* Total Completions */}
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
              <div className="text-4xl mb-2">✓</div>
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
                {user?.totalCompletions || 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Total Completions
              </div>
            </div>
          </div>
        </div>

        {/* History Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Dare History
          </h2>

          {error && (
            <ErrorMessage 
              message={error} 
              onRetry={offset === limit ? loadHistory : loadMore}
            />
          )}

          {history.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📝</div>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                No completed dares yet
              </p>
              <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">
                Complete your first dare to see it here!
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-2xl flex-shrink-0">
                        {getModeEmoji(item.mode)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-900 dark:text-white font-medium mb-1">
                          {item.dareText}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <span>✓</span>
                            <span>{formatDate(item.completedAt)}</span>
                          </span>
                          <span className="text-gray-400 dark:text-gray-600">•</span>
                          <span className="capitalize">{item.mode} mode</span>
                          {item.category && (
                            <>
                              <span className="text-gray-400 dark:text-gray-600">•</span>
                              <span className="capitalize">{item.category}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Load More Button */}
              {history.length < total && (
                <div className="mt-6 text-center">
                  <button
                    onClick={loadMore}
                    disabled={loadingMore}
                    className="min-h-[44px] px-6 py-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loadingMore ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-700 dark:border-gray-300"></div>
                        Loading...
                      </span>
                    ) : (
                      `Load More (${history.length} of ${total})`
                    )}
                  </button>
                </div>
              )}

              {/* Showing count */}
              <div className="mt-4 text-center text-sm text-gray-500 dark:text-gray-500">
                Showing {history.length} of {total} completed dares
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
