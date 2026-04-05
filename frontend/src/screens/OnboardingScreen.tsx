import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationService } from '../services/notificationService';

export const OnboardingScreen: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Darely | Welcome';
  }, []);

  const screens = [
    {
      title: "Welcome to Darely",
      content: "Every day, you get one dare. Just one. Simple, meaningful, totally doable. Complete it, build your streak, and watch yourself grow.",
      emoji: "✨"
    },
    {
      title: "Build Your Streak",
      content: "Complete dares every day to build your streak. Miss a day? No worries, you can always start fresh. The goal is progress, not perfection.",
      emoji: "🔥"
    },
    {
      title: "Choose Your Vibe",
      content: "Pick your mode: Chill for relaxed vibes, Chaos for spontaneous energy, or Wholesome for warm encouragement. Switch anytime to match your mood.",
      emoji: "🎭"
    }
  ];

  const handleNext = () => {
    if (currentScreen < screens.length - 1) {
      setCurrentScreen(currentScreen + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentScreen > 0) {
      setCurrentScreen(currentScreen - 1);
    }
  };

  const handleSkip = () => {
    navigate('/');
  };

  const handleComplete = async () => {
    // Request notification permission and subscribe if granted
    if (notificationService.isSupported()) {
      try {
        const permission = await notificationService.requestPermission();
        if (permission === 'granted') {
          // Subscribe to push notifications
          await notificationService.subscribe();
        }
      } catch (error) {
        console.error('Error setting up notifications:', error);
        // Continue to app even if notifications fail
      }
    }
    navigate('/');
  };

  const screen = screens[currentScreen];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Skip button */}
      <div className="p-4 flex justify-end">
        <button
          onClick={handleSkip}
          className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 min-h-[44px] min-w-[44px] px-4"
        >
          Skip
        </button>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-20">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-8">{screen.emoji}</div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            {screen.title}
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
            {screen.content}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="p-6 pb-8">
        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-6">
          {screens.map((_, index) => (
            <div
              key={index}
              className={`h-2 rounded-full transition-all ${
                index === currentScreen
                  ? 'w-8 bg-blue-600 dark:bg-blue-500'
                  : 'w-2 bg-gray-300 dark:bg-gray-600'
              }`}
            />
          ))}
        </div>

        {/* Navigation buttons */}
        <div className="flex gap-4">
          {currentScreen > 0 && (
            <button
              onClick={handlePrevious}
              className="flex-1 min-h-[44px] px-6 py-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              Back
            </button>
          )}
          <button
            onClick={handleNext}
            className={`${currentScreen === 0 ? 'w-full' : 'flex-1'} min-h-[44px] px-6 py-3 rounded-lg bg-blue-600 dark:bg-blue-500 text-white font-medium hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors`}
          >
            {currentScreen === screens.length - 1 ? 'Get Started' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};
