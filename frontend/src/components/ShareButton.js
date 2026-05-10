import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { shareService } from '../services/shareService';
import { Button } from './Button';
export const ShareButton = ({ dareText, streak, mode, isCompleted = false, variant = 'secondary', className = '', onShareComplete }) => {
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
            }
            else {
                // Show social media options as fallback
                setShowSocialOptions(true);
                onShareComplete?.(false, 'fallback');
            }
        }
        catch (error) {
            console.error('Share failed:', error);
            setShowSocialOptions(true);
            onShareComplete?.(false, 'error');
        }
        finally {
            setIsSharing(false);
        }
    };
    const handleSocialShare = (platform) => {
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
    const shareIcon = shareService.getShareIcon();
    const shareText = shareService.getShareButtonText();
    if (showSocialOptions) {
        return (_jsxs("div", { className: "relative", children: [_jsxs("div", { className: "absolute bottom-full left-0 mb-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 min-w-[200px] z-10", children: [_jsx("h3", { className: "text-sm font-medium text-gray-900 dark:text-white mb-3", children: "Share on:" }), _jsxs("div", { className: "space-y-2", children: [_jsxs("button", { onClick: () => handleSocialShare('twitter'), className: "w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors", children: [_jsx("span", { className: "text-lg", children: "\uD83D\uDC26" }), _jsx("span", { className: "text-sm text-gray-700 dark:text-gray-300", children: "Twitter" })] }), _jsxs("button", { onClick: () => handleSocialShare('facebook'), className: "w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors", children: [_jsx("span", { className: "text-lg", children: "\uD83D\uDCD8" }), _jsx("span", { className: "text-sm text-gray-700 dark:text-gray-300", children: "Facebook" })] }), _jsxs("button", { onClick: () => handleSocialShare('whatsapp'), className: "w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors", children: [_jsx("span", { className: "text-lg", children: "\uD83D\uDCAC" }), _jsx("span", { className: "text-sm text-gray-700 dark:text-gray-300", children: "WhatsApp" })] }), _jsxs("button", { onClick: () => handleSocialShare('linkedin'), className: "w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors", children: [_jsx("span", { className: "text-lg", children: "\uD83D\uDCBC" }), _jsx("span", { className: "text-sm text-gray-700 dark:text-gray-300", children: "LinkedIn" })] })] }), _jsx("button", { onClick: () => setShowSocialOptions(false), className: "w-full mt-3 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors", children: "Cancel" })] }), _jsxs(Button, { onClick: () => setShowSocialOptions(false), variant: variant, mode: mode, className: className, children: [_jsx("span", { className: "mr-2", children: shareIcon }), shareText] })] }));
    }
    return (_jsxs(Button, { onClick: handleShare, variant: variant, mode: mode, loading: isSharing, className: className, disabled: isSharing, children: [_jsx("span", { className: "mr-2", children: shareIcon }), isSharing ? 'Sharing...' : shareText] }));
};
