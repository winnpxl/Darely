import { Shuffle } from 'kubai-icons-react';
import React, { useState, useEffect } from 'react';
import { swService } from '../services/swService';

export const UpdateNotification: React.FC = () => {
  const [showUpdate, setShowUpdate] = useState(false);

  useEffect(() => {
    const handleUpdateAvailable = () => {
      setShowUpdate(true);
    };

    // Listen for service worker updates
    window.addEventListener('sw-update-available', handleUpdateAvailable);

    return () => {
      window.removeEventListener('sw-update-available', handleUpdateAvailable);
    };
  }, []);

  const handleUpdate = () => {
    swService.skipWaiting();
    window.location.reload();
  };

  const handleDismiss = () => {
    setShowUpdate(false);
  };

  if (!showUpdate) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 max-w-md mx-auto">
      <div className="bg-blue-600 dark:bg-blue-500 text-white rounded-lg shadow-lg p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <span className="text-2xl"><Shuffle size={24} className="inline-block align-middle shrink-0" aria-hidden="true" /></span>
          </div>
          <div className="flex-1">
            <h3 className="font-medium mb-1">Update Available</h3>
            <p className="text-sm text-blue-100 mb-3">
              A new version of Darely is available with improvements and bug fixes.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleUpdate}
                className="min-h-[36px] px-4 py-2 bg-white text-blue-600 rounded-md text-sm font-medium hover:bg-blue-50 transition-colors"
              >
                Update Now
              </button>
              <button
                onClick={handleDismiss}
                className="min-h-[36px] px-4 py-2 text-blue-100 hover:text-white text-sm font-medium transition-colors"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};