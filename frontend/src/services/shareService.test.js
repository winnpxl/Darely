import { describe, it, expect, vi, beforeEach } from 'vitest';
import { shareService } from './shareService';
describe('ShareService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Mock window.location
        Object.defineProperty(window, 'location', {
            value: { origin: 'https://darely.app' },
            writable: true
        });
        // Mock navigator
        Object.defineProperty(global, 'navigator', {
            value: {
                share: vi.fn().mockResolvedValue(undefined),
                clipboard: { writeText: vi.fn().mockResolvedValue(undefined) }
            },
            writable: true
        });
        // Mock document
        Object.defineProperty(global, 'document', {
            value: {
                createElement: vi.fn().mockReturnValue({
                    value: '', style: {}, focus: vi.fn(), select: vi.fn()
                }),
                body: { appendChild: vi.fn(), removeChild: vi.fn() },
                execCommand: vi.fn().mockReturnValue(true)
            },
            writable: true
        });
        global.atob = vi.fn((str) => str);
        global.btoa = vi.fn((str) => str);
    });
    describe('generateShareContent', () => {
        it('should generate completion share content for first dare', () => {
            const content = shareService.generateShareContent({
                dareText: 'Take a 5-minute walk',
                streak: 1,
                mode: 'chill',
                isCompleted: true
            });
            expect(content.title).toBe('Dare completed! 🌊');
            expect(content.text).toContain('Just completed my first Darely dare!');
            expect(content.text).toContain('Take a 5-minute walk');
            expect(content.text).toContain('#ChillVibes #Mindful');
            expect(content.url).toBe('https://darely.app');
        });
        it('should generate general share content when not completed', () => {
            const content = shareService.generateShareContent({
                dareText: 'Call a friend',
                streak: 5,
                mode: 'wholesome',
                isCompleted: false
            });
            expect(content.title).toBe('Today\'s Darely dare 🌟');
            expect(content.text).toContain('Check out today\'s dare!');
            expect(content.text).toContain('Call a friend');
            expect(content.text).toContain('Join me on Darely');
        });
    });
    describe('share', () => {
        it('should use Web Share API when available', async () => {
            const result = await shareService.share({
                dareText: 'Test dare',
                streak: 5,
                mode: 'chill'
            });
            expect(result.success).toBe(true);
            expect(result.method).toBe('webapi');
        });
    });
    describe('generateSocialMediaUrls', () => {
        it('should generate correct social media URLs', () => {
            const urls = shareService.generateSocialMediaUrls({
                dareText: 'Test dare',
                streak: 5,
                mode: 'chill',
                isCompleted: true
            });
            expect(urls.twitter).toContain('twitter.com/intent/tweet');
            expect(urls.facebook).toContain('facebook.com/sharer');
            expect(urls.whatsapp).toContain('wa.me');
        });
    });
});
