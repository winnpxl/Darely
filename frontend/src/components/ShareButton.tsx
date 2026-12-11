import { Share, Bird, BookOpen, MessageCircle, Briefcase } from 'kubai-icons-react';
import React, { useState } from 'react';
import { shareService } from '../services/shareService';
import { Button } from './Button';
import type { Mode } from '../types';

interface ShareButtonProps {
  dareText: string;
  streak: number;
  mode: Mode;
  isCompleted?: boolean;
  variant?: 'primary' | 'secondary' | 'tertiary';
  className?: string;
  onShareComplete?: (success: boolean, method: string) => void;
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  dareText,
  streak,
  mode,
  isCompleted = false,
  variant = 'secondary',
  className = '',
  onShareComplete
}) => {
  const [isSharing, setIsSharing] = useState(false);
  const [showSocialOptions, setShowSocialOptions] = useState(false);

  const handleShare = async () => {
    setIsSharing(true);

    try {
      const result = await shareService.share({
        dareText,
        streak,
        mode,
        isCompleted
      });

      if (result.success) {
        onShareComplete?.(true, result.method);
        
        // Show success feedback
        if (result.method === 'clipboard') {
          // Could show a toast notification here
          console.log(result.message);
        }
      } else {
        // Show social media options as fallback
        setShowSocialOptions(true);
        onShareComplete?.(false, 'fallback');
      }
    } catch (error) {
      console.error('Share failed:', error);
      setShowSocialOptions(true);
      onShareComplete?.(false, 'error');
    } finally {
      setIsSharing(false);
    }
  };

  const handleSocialShare = (platform: string) => {
    const urls = shareService.generateSocialMediaUrls({
      dareText,
      streak,
      mode,
      isCompleted
    });

    const url = urls[platform];
    if (url) {
      window.open(url, '_blank', 'width=600,height=400');
      onShareComplete?.(true, platform);
    }
    setShowSocialOptions(false);
  };

  const shareText = shareService.getShareButtonText();

  if (showSocialOptions) {
    return (
      <div className="relative">
        <div className="absolute bottom-full left-0 mb-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 min-w-[200px] z-10">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            Share on:
          </h3>
          <div className="space-y-2">
            <button
              onClick={() => handleSocialShare('twitter')}
              className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <span className="text-lg"><Bird size={20} className="inline-block align-middle shrink-0" aria-hidden="true" /></span>
              <span className="text-sm text-gray-700 dark:text-gray-300">Twitter</span>
            </button>
            <button
              onClick={() => handleSocialShare('facebook')}
              className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <span className="text-lg"><BookOpen size={20} className="inline-block align-middle shrink-0" aria-hidden="true" /></span>
              <span className="text-sm text-gray-700 dark:text-gray-300">Facebook</span>
            </button>
            <button
              onClick={() => handleSocialShare('whatsapp')}
              className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <span className="text-lg"><MessageCircle size={20} className="inline-block align-middle shrink-0" aria-hidden="true" /></span>
              <span className="text-sm text-gray-700 dark:text-gray-300">WhatsApp</span>
            </button>
            <button
              onClick={() => handleSocialShare('linkedin')}
              className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <span className="text-lg"><Briefcase size={20} className="inline-block align-middle shrink-0" aria-hidden="true" /></span>
              <span className="text-sm text-gray-700 dark:text-gray-300">LinkedIn</span>
            </button>
          </div>
          <button
            onClick={() => setShowSocialOptions(false)}
            className="w-full mt-3 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          >
            Cancel
          </button>
        </div>
        
        <Button
          onClick={() => setShowSocialOptions(false)}
          variant={variant}
          mode={mode}
          className={className}
        >
          <span className="mr-2"><Share size={20} className="inline-block align-middle shrink-0" aria-hidden="true" /></span>
          {shareText}
        </Button>
      </div>
    );
  }

  return (
    <Button
      onClick={handleShare}
      variant={variant}
      mode={mode}
      loading={isSharing}
      className={className}
      disabled={isSharing}
    >
      <span className="mr-2"><Share size={20} className="inline-block align-middle shrink-0" aria-hidden="true" /></span>
      {isSharing ? 'Sharing...' : shareText}
    </Button>
  );
};