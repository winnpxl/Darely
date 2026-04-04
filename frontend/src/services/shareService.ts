import type { Mode } from '../types';

interface ShareData {
  title: string;
  text: string;
  url?: string;
}

interface ShareContent {
  dareText: string;
  streak: number;
  mode: Mode;
  isCompleted?: boolean;
}

class ShareService {
  /**
   * Check if Web Share API is supported
   */
  public isWebShareSupported(): boolean {
    return 'share' in navigator && typeof navigator.share === 'function';
  }

  /**
   * Check if clipboard API is supported (fallback)
   */
  public isClipboardSupported(): boolean {
    return 'clipboard' in navigator && typeof navigator.clipboard?.writeText === 'function';
  }

  /**
   * Generate shareable content based on dare completion
   */
  public generateShareContent(content: ShareContent): ShareData {
    const { dareText, streak, mode, isCompleted = false } = content;
    
    // Mode-specific emojis and personality
    const modeEmojis = {
      chill: '🌊',
      chaos: '⚡',
      wholesome: '🌟'
    };

    const modeHashtags = {
      chill: '#ChillVibes #Mindful',
      chaos: '#ChaosMode #Spontaneous', 
      wholesome: '#Wholesome #Positive'
    };

    const emoji = modeEmojis[mode];
    const hashtags = modeHashtags[mode];

    let title: string;
    let text: string;

    if (isCompleted) {
      // Completion share
      title = `Dare completed! ${emoji}`;
      
      if (streak === 1) {
        text = `Just completed my first Darely dare! ${emoji}\n\n"${dareText}"\n\n🔥 Starting my streak journey!\n\n${hashtags} #Darely #DareToGrow`;
      } else if (streak >= 100) {
        text = `🎉 100+ day streak! Just completed another Darely dare! ${emoji}\n\n"${dareText}"\n\n🔥 ${streak} days strong and counting!\n\n${hashtags} #Darely #DareToGrow #StreakMaster`;
      } else if (streak >= 30) {
        text = `🎉 30+ day streak! Just completed my Darely dare! ${emoji}\n\n"${dareText}"\n\n🔥 ${streak} days strong!\n\n${hashtags} #Darely #DareToGrow #StreakChampion`;
      } else if (streak >= 7) {
        text = `Week streak! Just completed my Darely dare! ${emoji}\n\n"${dareText}"\n\n🔥 ${streak} days in a row!\n\n${hashtags} #Darely #DareToGrow #WeekStrong`;
      } else {
        text = `Just completed my Darely dare! ${emoji}\n\n"${dareText}"\n\n🔥 ${streak} day streak!\n\n${hashtags} #Darely #DareToGrow`;
      }
    } else {
      // General dare share (without completion)
      title = `Today's Darely dare ${emoji}`;
      text = `Check out today's dare! ${emoji}\n\n"${dareText}"\n\nJoin me on Darely - one dare, every day! 🚀\n\n${hashtags} #Darely #DareToGrow`;
    }

    return {
      title,
      text,
      url: window.location.origin
    };
  }

  /**
   * Share using Web Share API
   */
  public async shareViaWebAPI(shareData: ShareData): Promise<boolean> {
    if (!this.isWebShareSupported()) {
      return false;
    }

    try {
      await navigator.share(shareData);
      return true;
    } catch (error) {
      // User cancelled or error occurred
      console.log('Web Share cancelled or failed:', error);
      return false;
    }
  }

  /**
   * Copy to clipboard as fallback
   */
  public async copyToClipboard(text: string): Promise<boolean> {
    if (!this.isClipboardSupported()) {
      // Fallback to older method
      return this.copyToClipboardFallback(text);
    }

    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      console.error('Clipboard write failed:', error);
      return this.copyToClipboardFallback(text);
    }
  }

  /**
   * Fallback clipboard method for older browsers
   */
  private copyToClipboardFallback(text: string): boolean {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      return successful;
    } catch (error) {
      console.error('Fallback clipboard copy failed:', error);
      return false;
    }
  }

  /**
   * Main share function that tries Web Share API first, then clipboard
   */
  public async share(content: ShareContent): Promise<{ success: boolean; method: 'webapi' | 'clipboard' | 'none'; message: string }> {
    const shareData = this.generateShareContent(content);

    // Try Web Share API first
    if (this.isWebShareSupported()) {
      const webShareSuccess = await this.shareViaWebAPI(shareData);
      if (webShareSuccess) {
        return {
          success: true,
          method: 'webapi',
          message: 'Shared successfully!'
        };
      }
    }

    // Fallback to clipboard
    const clipboardSuccess = await this.copyToClipboard(shareData.text);
    if (clipboardSuccess) {
      return {
        success: true,
        method: 'clipboard',
        message: 'Copied to clipboard! Paste it anywhere to share.'
      };
    }

    // Both methods failed
    return {
      success: false,
      method: 'none',
      message: 'Sharing not available on this device.'
    };
  }

  /**
   * Generate social media specific URLs (for manual sharing)
   */
  public generateSocialMediaUrls(content: ShareContent): Record<string, string> {
    const shareData = this.generateShareContent(content);
    const encodedText = encodeURIComponent(shareData.text);
    const encodedUrl = encodeURIComponent(shareData.url || '');

    return {
      twitter: `https://twitter.com/intent/tweet?text=${encodedText}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}&summary=${encodedText}`,
      reddit: `https://reddit.com/submit?url=${encodedUrl}&title=${encodeURIComponent(shareData.title)}`,
      whatsapp: `https://wa.me/?text=${encodedText}`,
      telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`
    };
  }

  /**
   * Get appropriate share button text based on platform capabilities
   */
  public getShareButtonText(): string {
    if (this.isWebShareSupported()) {
      return 'Share';
    } else if (this.isClipboardSupported()) {
      return 'Copy to Share';
    } else {
      return 'Share Options';
    }
  }

  /**
   * Get share icon based on platform capabilities
   */
  public getShareIcon(): string {
    if (this.isWebShareSupported()) {
      return '📤'; // Share icon
    } else if (this.isClipboardSupported()) {
      return '📋'; // Clipboard icon
    } else {
      return '🔗'; // Link icon
    }
  }
}

export const shareService = new ShareService();