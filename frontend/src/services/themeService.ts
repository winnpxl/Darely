export type Theme = 'light' | 'dark' | 'system';

class ThemeService {
  private currentTheme: Theme = 'system';
  private transitionTimer: ReturnType<typeof setTimeout> | undefined;
  private mediaQuery: MediaQueryList;
  private listeners: Set<(isDark: boolean) => void> = new Set();

  constructor() {
    this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    this.initializeTheme();
    this.setupSystemListener();
  }

  private initializeTheme() {
    const saved = localStorage.getItem('theme');
    this.currentTheme = saved === 'light' || saved === 'dark' ? saved : 'system';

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

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#1c191e' : '#f8f7f2');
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

  public setTheme(theme: Theme) {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      clearTimeout(this.transitionTimer);
      document.documentElement.classList.add('theme-transition');
      this.transitionTimer = setTimeout(() => {
        document.documentElement.classList.remove('theme-transition');
      }, 240);
    }
    this.currentTheme = theme;
    localStorage.setItem('theme', theme);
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
    clearTimeout(this.transitionTimer);
    document.documentElement.classList.remove('theme-transition');
    this.mediaQuery.removeEventListener('change', this.handleSystemThemeChange);
    this.listeners.clear();
  }
}

export const themeService = new ThemeService();
