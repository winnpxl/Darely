export type Theme = 'light' | 'dark' | 'system';

class ThemeService {
  private currentTheme: Theme = 'system';
  private mediaQuery: MediaQueryList;
  private listeners: Set<(isDark: boolean) => void> = new Set();

  constructor() {
    this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    this.initializeTheme();
    this.setupSystemListener();
  }

  private initializeTheme() {
    // Force system theme so UI always matches device native theme
    this.currentTheme = 'system';
    localStorage.setItem('theme', 'system');

    this.applyTheme();
  }

  private setupSystemListener() {
    this.mediaQuery.addEventListener('change', this.handleSystemThemeChange);
  }

  private handleSystemThemeChange = () => {
    if (this.currentTheme === 'system') {
      this.applyTheme();
      this.notifyListeners();
    }
  };

  private applyTheme() {
    const isDark = this.getIsDark();
    
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }

    const themeColorMeta = document.querySelector('meta[name=\"theme-color\"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#0F0F0F' : '#FFFFFF');
    }
  }

  private notifyListeners() {
    const isDark = this.getIsDark();
    this.listeners.forEach(listener => listener(isDark));
  }

  public getIsDark(): boolean {
    switch (this.currentTheme) {
      case 'dark':
        return true;
      case 'light':
        return false;
      case 'system':
        return this.mediaQuery.matches;
      default:
        return false;
    }
  }

  public getTheme(): Theme {
    return this.currentTheme;
  }

  public setTheme(_theme: Theme) {
    // Keep public API stable but enforce system preference.
    this.currentTheme = 'system';
    localStorage.setItem('theme', 'system');
    this.applyTheme();
    this.notifyListeners();
  }

  public getSystemPreference(): boolean {
    return this.mediaQuery.matches;
  }

  public addListener(listener: (isDark: boolean) => void) {
    this.listeners.add(listener);
    // Immediately call with current state
    listener(this.getIsDark());
  }

  public removeListener(listener: (isDark: boolean) => void) {
    this.listeners.delete(listener);
  }

  public cleanup() {
    this.mediaQuery.removeEventListener('change', this.handleSystemThemeChange);
    this.listeners.clear();
  }
}

export const themeService = new ThemeService();
