import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ShareButton } from './ShareButton';
import { shareService } from '../services/shareService';
// Mock the share service
vi.mock('../services/shareService', () => ({
    shareService: {
        share: vi.fn(),
        generateSocialMediaUrls: vi.fn(),
        getShareIcon: vi.fn(() => '📤'),
        getShareButtonText: vi.fn(() => 'Share')
    }
}));
// Mock window.open
Object.defineProperty(window, 'open', {
    value: vi.fn(),
    writable: true
});
describe('ShareButton', () => {
    const defaultProps = {
        dareText: 'Take a 5-minute walk',
        streak: 5,
        mode: 'chill'
    };
    beforeEach(() => {
        vi.clearAllMocks();
    });
    it('should render share button with correct text and icon', () => {
        render(_jsx(ShareButton, { ...defaultProps }));
        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
        expect(button).toHaveTextContent('Share');
        expect(button).toHaveTextContent('📤');
    });
    it('should call share service when clicked', async () => {
        const mockShare = vi.mocked(shareService.share);
        mockShare.mockResolvedValue({
            success: true,
            method: 'webapi',
            message: 'Shared successfully!'
        });
        render(_jsx(ShareButton, { ...defaultProps }));
        const button = screen.getByRole('button');
        fireEvent.click(button);
        expect(mockShare).toHaveBeenCalledWith({
            dareText: 'Take a 5-minute walk',
            streak: 5,
            mode: 'chill',
            isCompleted: false
        });
    });
    it('should show loading state while sharing', async () => {
        const mockShare = vi.mocked(shareService.share);
        mockShare.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
        render(_jsx(ShareButton, { ...defaultProps }));
        const button = screen.getByRole('button');
        fireEvent.click(button);
        expect(button).toHaveTextContent('Sharing...');
        expect(button).toBeDisabled();
    });
    it('should call onShareComplete callback on successful share', async () => {
        const mockShare = vi.mocked(shareService.share);
        mockShare.mockResolvedValue({
            success: true,
            method: 'webapi',
            message: 'Shared successfully!'
        });
        const onShareComplete = vi.fn();
        render(_jsx(ShareButton, { ...defaultProps, onShareComplete: onShareComplete }));
        const button = screen.getByRole('button');
        fireEvent.click(button);
        await waitFor(() => {
            expect(onShareComplete).toHaveBeenCalledWith(true, 'webapi');
        });
    });
    it('should show social media options when share fails', async () => {
        const mockShare = vi.mocked(shareService.share);
        mockShare.mockResolvedValue({
            success: false,
            method: 'none',
            message: 'Sharing not available'
        });
        const mockGenerateUrls = vi.mocked(shareService.generateSocialMediaUrls);
        mockGenerateUrls.mockReturnValue({
            twitter: 'https://twitter.com/intent/tweet?text=test',
            facebook: 'https://facebook.com/sharer?url=test',
            whatsapp: 'https://wa.me/?text=test',
            linkedin: 'https://linkedin.com/sharing?url=test'
        });
        render(_jsx(ShareButton, { ...defaultProps }));
        const button = screen.getByRole('button');
        fireEvent.click(button);
        await waitFor(() => {
            expect(screen.getByText('Share on:')).toBeInTheDocument();
            expect(screen.getByText('Twitter')).toBeInTheDocument();
            expect(screen.getByText('Facebook')).toBeInTheDocument();
            expect(screen.getByText('WhatsApp')).toBeInTheDocument();
            expect(screen.getByText('LinkedIn')).toBeInTheDocument();
        });
    });
    it('should open social media URL when social option is clicked', async () => {
        const mockShare = vi.mocked(shareService.share);
        mockShare.mockResolvedValue({
            success: false,
            method: 'none',
            message: 'Sharing not available'
        });
        const mockGenerateUrls = vi.mocked(shareService.generateSocialMediaUrls);
        mockGenerateUrls.mockReturnValue({
            twitter: 'https://twitter.com/intent/tweet?text=test',
            facebook: 'https://facebook.com/sharer?url=test',
            whatsapp: 'https://wa.me/?text=test',
            linkedin: 'https://linkedin.com/sharing?url=test'
        });
        const onShareComplete = vi.fn();
        render(_jsx(ShareButton, { ...defaultProps, onShareComplete: onShareComplete }));
        // First click to show social options
        const button = screen.getByRole('button');
        fireEvent.click(button);
        await waitFor(() => {
            expect(screen.getByText('Twitter')).toBeInTheDocument();
        });
        // Click on Twitter option
        const twitterButton = screen.getByText('Twitter');
        fireEvent.click(twitterButton);
        expect(window.open).toHaveBeenCalledWith('https://twitter.com/intent/tweet?text=test', '_blank', 'width=600,height=400');
        expect(onShareComplete).toHaveBeenCalledWith(true, 'twitter');
    });
    it('should close social options when cancel is clicked', async () => {
        const mockShare = vi.mocked(shareService.share);
        mockShare.mockResolvedValue({
            success: false,
            method: 'none',
            message: 'Sharing not available'
        });
        const mockGenerateUrls = vi.mocked(shareService.generateSocialMediaUrls);
        mockGenerateUrls.mockReturnValue({
            twitter: 'https://twitter.com/intent/tweet?text=test',
            facebook: 'https://facebook.com/sharer?url=test',
            whatsapp: 'https://wa.me/?text=test',
            linkedin: 'https://linkedin.com/sharing?url=test'
        });
        render(_jsx(ShareButton, { ...defaultProps }));
        // First click to show social options
        const button = screen.getByRole('button');
        fireEvent.click(button);
        await waitFor(() => {
            expect(screen.getByText('Cancel')).toBeInTheDocument();
        });
        // Click cancel
        const cancelButton = screen.getByText('Cancel');
        fireEvent.click(cancelButton);
        expect(screen.queryByText('Share on:')).not.toBeInTheDocument();
    });
    it('should pass isCompleted prop to share service', async () => {
        const mockShare = vi.mocked(shareService.share);
        mockShare.mockResolvedValue({
            success: true,
            method: 'webapi',
            message: 'Shared successfully!'
        });
        render(_jsx(ShareButton, { ...defaultProps, isCompleted: true }));
        const button = screen.getByRole('button');
        fireEvent.click(button);
        expect(mockShare).toHaveBeenCalledWith({
            dareText: 'Take a 5-minute walk',
            streak: 5,
            mode: 'chill',
            isCompleted: true
        });
    });
    it('should apply custom className', () => {
        render(_jsx(ShareButton, { ...defaultProps, className: "custom-class" }));
        const button = screen.getByRole('button');
        expect(button).toHaveClass('custom-class');
    });
    it('should use correct variant and size props', () => {
        render(_jsx(ShareButton, { ...defaultProps, variant: "primary", size: "lg" }));
        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
        // Button component should receive these props
    });
    it('should handle share service errors gracefully', async () => {
        const mockShare = vi.mocked(shareService.share);
        mockShare.mockRejectedValue(new Error('Share failed'));
        const mockGenerateUrls = vi.mocked(shareService.generateSocialMediaUrls);
        mockGenerateUrls.mockReturnValue({
            twitter: 'https://twitter.com/intent/tweet?text=test',
            facebook: 'https://facebook.com/sharer?url=test',
            whatsapp: 'https://wa.me/?text=test',
            linkedin: 'https://linkedin.com/sharing?url=test'
        });
        const onShareComplete = vi.fn();
        render(_jsx(ShareButton, { ...defaultProps, onShareComplete: onShareComplete }));
        const button = screen.getByRole('button');
        fireEvent.click(button);
        await waitFor(() => {
            expect(screen.getByText('Share on:')).toBeInTheDocument();
            expect(onShareComplete).toHaveBeenCalledWith(false, 'error');
        });
    });
});
