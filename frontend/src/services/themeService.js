class ThemeService {
    constructor() {
        this.currentTheme = 'system';
        this.listeners = new Set();
        this.handleSystemThemeChange = () => {
            if (this.currentTheme === 'system') {
                this.applyTheme();
                this.notifyListeners();
            }
        };
        this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        this.initializeTheme();
        this.setupSystemListener();
    }
    initializeTheme() {
        // Force system theme so UI always matches device native theme
        this.currentTheme = 'system';
        localStorage.setItem('theme', 'system');
        this.applyTheme();
    }
    setupSystemListener() {
        this.mediaQuery.addEventListener('change', this.handleSystemThemeChange);
    }
    applyTheme() {
        const isDark = this.getIsDark();
        if (isDark) {
            document.documentElement.classList.add('dark');
            document.documentElement.style.colorScheme = 'dark';
        }
        else {
            document.documentElement.classList.remove('dark');
            document.documentElement.style.colorScheme = 'light';
        }
        const themeColorMeta = document.querySelector('meta[name=\"theme-color\"]');
        if (themeColorMeta) {
            themeColorMeta.setAttribute('content', isDark ? '#0F0F0F' : '#FFFFFF');
        }
    }
    notifyListeners() {
        const isDark = this.getIsDark();
        this.listeners.forEach(listener => listener(isDark));
    }
    getIsDark() {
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
    getTheme() {
        return this.currentTheme;
    }
    setTheme(_theme) {
        // Keep public API stable but enforce system preference.
        this.currentTheme = 'system';
        localStorage.setItem('theme', 'system');
        this.applyTheme();
        this.notifyListeners();
    }
    getSystemPreference() {
        return this.mediaQuery.matches;
    }
    addListener(listener) {
        this.listeners.add(listener);
        // Immediately call with current state
        listener(this.getIsDark());
    }
    removeListener(listener) {
        this.listeners.delete(listener);
    }
    cleanup() {
        this.mediaQuery.removeEventListener('change', this.handleSystemThemeChange);
        this.listeners.clear();
    }
}
export const themeService = new ThemeService();
