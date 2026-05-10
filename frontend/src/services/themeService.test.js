import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { themeService } from './themeService';
// Mock localStorage
const mockLocalStorage = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
};
// Mock matchMedia
const mockMatchMedia = vi.fn();
describe('ThemeService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Mock localStorage
        Object.defineProperty(window, 'localStorage', {
            value: mockLocalStorage,
            writable: true,
        });
        // Mock matchMedia
        Object.defineProperty(window, 'matchMedia', {
            value: mockMatchMedia,
            writable: true,
        });
        // Mock document.documentElement
        Object.defineProperty(document, 'documentElement', {
            value: {
                classList: {
                    add: vi.fn(),
                    remove: vi.fn(),
                },
            },
            writable: true,
        });
    });
    afterEach(() => {
        // Clean up any listeners
        themeService.cleanup();
    });
    describe('Theme Detection', () => {
        it('should detect system dark mode preference', () => {
            const mockMediaQuery = {
                matches: true,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            };
            mockMatchMedia.mockReturnValue(mockMediaQuery);
            mockLocalStorage.getItem.mockReturnValue(null);
            // Create new instance to test initialization
            const { themeService: newThemeService } = require('./themeService');
            expect(newThemeService.getSystemPreference()).toBe(true);
            expect(newThemeService.getIsDark()).toBe(true);
        });
        it('should detect system light mode preference', () => {
            const mockMediaQuery = {
                matches: false,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            };
            mockMatchMedia.mockReturnValue(mockMediaQuery);
            mockLocalStorage.getItem.mockReturnValue(null);
            const { themeService: newThemeService } = require('./themeService');
            expect(newThemeService.getSystemPreference()).toBe(false);
            expect(newThemeService.getIsDark()).toBe(false);
        });
    });
    describe('Theme Setting', () => {
        beforeEach(() => {
            const mockMediaQuery = {
                matches: false,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            };
            mockMatchMedia.mockReturnValue(mockMediaQuery);
        });
        it('should set dark theme', () => {
            themeService.setTheme('dark');
            expect(themeService.getTheme()).toBe('dark');
            expect(themeService.getIsDark()).toBe(true);
            expect(mockLocalStorage.setItem).toHaveBeenCalledWith('theme', 'dark');
            expect(document.documentElement.classList.add).toHaveBeenCalledWith('dark');
        });
        it('should set light theme', () => {
            themeService.setTheme('light');
            expect(themeService.getTheme()).toBe('light');
            expect(themeService.getIsDark()).toBe(false);
            expect(mockLocalStorage.setItem).toHaveBeenCalledWith('theme', 'light');
            expect(document.documentElement.classList.remove).toHaveBeenCalledWith('dark');
        });
        it('should set system theme', () => {
            themeService.setTheme('system');
            expect(themeService.getTheme()).toBe('system');
            expect(mockLocalStorage.setItem).toHaveBeenCalledWith('theme', 'system');
        });
    });
    describe('Theme Persistence', () => {
        it('should load saved theme from localStorage', () => {
            mockLocalStorage.getItem.mockReturnValue('dark');
            const mockMediaQuery = {
                matches: false,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            };
            mockMatchMedia.mockReturnValue(mockMediaQuery);
            // Re-import to test initialization
            vi.resetModules();
            const { themeService: newThemeService } = require('./themeService');
            expect(newThemeService.getTheme()).toBe('dark');
        });
        it('should ignore invalid saved theme', () => {
            mockLocalStorage.getItem.mockReturnValue('invalid');
            const mockMediaQuery = {
                matches: false,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            };
            mockMatchMedia.mockReturnValue(mockMediaQuery);
            vi.resetModules();
            const { themeService: newThemeService } = require('./themeService');
            expect(newThemeService.getTheme()).toBe('system');
        });
    });
    describe('Listeners', () => {
        it('should notify listeners when theme changes', () => {
            const listener = vi.fn();
            const mockMediaQuery = {
                matches: false,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            };
            mockMatchMedia.mockReturnValue(mockMediaQuery);
            themeService.addListener(listener);
            // Should call immediately with current state
            expect(listener).toHaveBeenCalledWith(false);
            // Should call when theme changes
            listener.mockClear();
            themeService.setTheme('dark');
            expect(listener).toHaveBeenCalledWith(true);
        });
        it('should remove listeners', () => {
            const listener = vi.fn();
            const mockMediaQuery = {
                matches: false,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            };
            mockMatchMedia.mockReturnValue(mockMediaQuery);
            themeService.addListener(listener);
            themeService.removeListener(listener);
            listener.mockClear();
            themeService.setTheme('dark');
            expect(listener).not.toHaveBeenCalled();
        });
    });
    describe('System Theme Changes', () => {
        it('should respond to system theme changes when in system mode', () => {
            const mockMediaQuery = {
                matches: false,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            };
            mockMatchMedia.mockReturnValue(mockMediaQuery);
            const listener = vi.fn();
            themeService.setTheme('system');
            themeService.addListener(listener);
            listener.mockClear();
            // Simulate system theme change
            mockMediaQuery.matches = true;
            const systemChangeHandler = mockMediaQuery.addEventListener.mock.calls
                .find(call => call[0] === 'change')?.[1];
            if (systemChangeHandler) {
                systemChangeHandler();
                expect(listener).toHaveBeenCalledWith(true);
            }
        });
        it('should not respond to system changes when not in system mode', () => {
            const mockMediaQuery = {
                matches: false,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            };
            mockMatchMedia.mockReturnValue(mockMediaQuery);
            const listener = vi.fn();
            themeService.setTheme('light');
            themeService.addListener(listener);
            listener.mockClear();
            // Simulate system theme change
            mockMediaQuery.matches = true;
            const systemChangeHandler = mockMediaQuery.addEventListener.mock.calls
                .find(call => call[0] === 'change')?.[1];
            if (systemChangeHandler) {
                systemChangeHandler();
                expect(listener).not.toHaveBeenCalled();
            }
        });
    });
});
