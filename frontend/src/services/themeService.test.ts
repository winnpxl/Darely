import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('theme preferences', () => {
 let matches: boolean;
 let change: (() => void) | undefined;
 beforeEach(() => {
  vi.resetModules();
  matches = false;
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  document.head.innerHTML = '<meta name="theme-color" content="#f8f7f2">';
  vi.stubGlobal('matchMedia', vi.fn(() => ({
   get matches() { return matches; },
   addEventListener: (_: string, listener: () => void) => { change = listener; },
   removeEventListener: vi.fn(),
  })));
 });
 afterEach(() => vi.unstubAllGlobals());
 it('follows the device until an explicit choice is made', async () => {
  const { themeService } = await import('./themeService');
  expect(themeService.getTheme()).toBe('system');
  matches = true;
  change?.();
  expect(document.documentElement).toHaveClass('dark');
  themeService.setTheme('light');
  change?.();
  expect(document.documentElement).not.toHaveClass('dark');
  expect(localStorage.getItem('theme')).toBe('light');
  themeService.cleanup();
 });
 it('briefly transitions explicit changes and respects reduced motion', async () => {
  vi.useFakeTimers();
  const { themeService } = await import('./themeService');
  themeService.setTheme('dark');
  expect(document.documentElement).toHaveClass('theme-transition');
  vi.advanceTimersByTime(240);
  expect(document.documentElement).not.toHaveClass('theme-transition');
  vi.mocked(window.matchMedia).mockReturnValue({ matches: true } as MediaQueryList);
  themeService.setTheme('light');
  expect(document.documentElement).not.toHaveClass('theme-transition');
  themeService.cleanup();
  vi.useRealTimers();
 });
 it('restores dark mode after reload and updates native browser colors', async () => {
  localStorage.setItem('theme', 'dark');
  const { themeService } = await import('./themeService');
  expect(themeService.getIsDark()).toBe(true);
  expect(document.documentElement).toHaveClass('dark');
  expect(document.documentElement.style.colorScheme).toBe('dark');
  expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#1c191e');
  themeService.setTheme('light');
  expect(document.documentElement.style.colorScheme).toBe('light');
  themeService.cleanup();
 });
});
