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
        // Check for saved theme preference
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
            this.currentTheme = savedTheme;
        }
        this.applyTheme();
    }
    setupSystemListener() {
        this.mediaQuery.addEventListener('change', this.handleSystemThemeChange);
    }
    applyTheme() {
        const isDark = this.getIsDark();
        if (isDark) {
            document.documentElement.classList.add('dark');
        }
        else {
            document.documentElement.classList.remove('dark');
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
    setTheme(theme) {
        this.currentTheme = theme;
        localStorage.setItem('theme', theme);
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
