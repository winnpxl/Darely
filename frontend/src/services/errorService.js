/**
 * Comprehensive error handling and recovery service
 */
class ErrorService {
    constructor() {
        this.defaultRetryConfig = {
            maxRetries: 3,
            baseDelay: 1000,
            maxDelay: 30000,
            backoffFactor: 2
        };
    }
    /**
     * Create standardized error from various error types
     */
    createError(error, context, component, action) {
        const fullContext = {
            component,
            action,
            timestamp: Date.now(),
            userAgent: navigator.userAgent,
            url: window.location.href,
            ...context
        };
        if (error instanceof Response) {
            return this.createHttpError(error, fullContext);
        }
        if (error instanceof Error) {
            return this.createJavaScriptError(error, fullContext);
        }
        if (typeof error === 'string') {
            return {
                type: 'client',
                message: error,
                context: fullContext,
                isRetryable: false,
                userMessage: this.getUserMessage('client', error)
            };
        }
        return {
            type: 'unknown',
            message: 'An unexpected error occurred',
            originalError: error,
            context: fullContext,
            isRetryable: false,
            userMessage: 'Something went wrong. Please try again.'
        };
    }
    /**
     * Create error from HTTP response
     */
    createHttpError(response, context) {
        const status = response.status;
        let type = 'server';
        let isRetryable = false;
        let message = `HTTP ${status}`;
        if (status >= 400 && status < 500) {
            type = status === 401 || status === 403 ? 'authentication' : 'validation';
            isRetryable = status === 401; // Retry auth errors (token might refresh)
        }
        else if (status >= 500) {
            type = 'server';
            isRetryable = true;
        }
        else if (status === 0 || !navigator.onLine) {
            type = 'network';
            isRetryable = true;
        }
        return {
            type,
            message,
            context,
            isRetryable,
            userMessage: this.getUserMessage(type, message, status)
        };
    }
    /**
     * Create error from JavaScript Error object
     */
    createJavaScriptError(error, context) {
        let type = 'client';
        let isRetryable = false;
        // Network errors
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            type = 'network';
            isRetryable = true;
        }
        // Timeout errors
        if (error.name === 'AbortError' || error.message.includes('timeout')) {
            type = 'network';
            isRetryable = true;
        }
        return {
            type,
            message: error.message,
            originalError: error,
            context,
            isRetryable,
            userMessage: this.getUserMessage(type, error.message)
        };
    }
    /**
     * Get user-friendly error message with mode-aware personality
     */
    getUserMessage(type, message, status) {
        const mode = this.getCurrentMode();
        switch (type) {
            case 'network':
                return mode === 'chaos'
                    ? "The internet gremlins are at it again! Check your connection and let's try this chaos once more."
                    : mode === 'wholesome'
                        ? "Looks like we lost connection for a moment. No worries, let's try again when you're ready! 🌟"
                        : "Connection lost. Please check your internet and try again.";
            case 'authentication':
                if (status === 401) {
                    return mode === 'chaos'
                        ? "Your session expired! Time to log back in and continue the chaos!"
                        : mode === 'wholesome'
                            ? "Your session has expired. Please sign in again to continue your journey! ✨"
                            : "Session expired. Please sign in again.";
                }
                return mode === 'chaos'
                    ? "Access denied! The system is being extra chaotic today."
                    : mode === 'wholesome'
                        ? "Oops! We couldn't verify your access. Let's get you sorted out! 💫"
                        : "Access denied. Please check your credentials.";
            case 'validation':
                return mode === 'chaos'
                    ? "The form is rebelling! Check your input and try taming it again."
                    : mode === 'wholesome'
                        ? "Almost there! Just need to fix a few details and you'll be all set! 🌈"
                        : "Please check your input and try again.";
            case 'server':
                return mode === 'chaos'
                    ? "Our servers are having a chaotic moment! Give us a sec to wrangle them back."
                    : mode === 'wholesome'
                        ? "Our servers are taking a little break. We'll have things running smoothly again soon! ☁️"
                        : "Server error. Please try again in a moment.";
            default:
                return mode === 'chaos'
                    ? "Something chaotic happened! Let's roll with it and try again."
                    : mode === 'wholesome'
                        ? "Something unexpected happened, but don't worry - we'll figure it out together! 🌻"
                        : "Something went wrong. Please try again.";
        }
    }
    /**
     * Get current user mode for personality-aware messages
     */
    getCurrentMode() {
        try {
            const authStore = localStorage.getItem('auth-store');
            if (authStore) {
                const parsed = JSON.parse(authStore);
                return parsed.state?.user?.currentMode || 'chill';
            }
        }
        catch {
            // Fallback to chill mode
        }
        return 'chill';
    }
    /**
     * Retry function with exponential backoff
     */
    async withRetry(fn, config = {}, onRetry) {
        const retryConfig = { ...this.defaultRetryConfig, ...config };
        let lastError;
        for (let attempt = 0; attempt <= retryConfig.maxRetries; attempt++) {
            try {
                return await fn();
            }
            catch (error) {
                lastError = this.createError(error);
                // Don't retry if error is not retryable or we've exhausted attempts
                if (!lastError.isRetryable || attempt === retryConfig.maxRetries) {
                    throw lastError;
                }
                // Calculate delay with exponential backoff
                const delay = Math.min(retryConfig.baseDelay * Math.pow(retryConfig.backoffFactor, attempt), retryConfig.maxDelay);
                // Add jitter to prevent thundering herd
                const jitteredDelay = delay + Math.random() * 1000;
                onRetry?.(attempt + 1, lastError);
                await this.delay(jitteredDelay);
            }
        }
        throw lastError;
    }
    /**
     * Log error for debugging (in development) or reporting (in production)
     */
    logError(error) {
        const logData = {
            type: error.type,
            message: error.message,
            context: error.context,
            stack: error.originalError?.stack,
            timestamp: new Date().toISOString()
        };
        if (process.env.NODE_ENV === 'development') {
            console.error('App Error:', logData);
        }
        else {
            // In production, you might want to send to an error reporting service
            // Example: Sentry, LogRocket, etc.
            console.error('Error logged:', error.message);
        }
    }
    /**
     * Check if error should trigger a sign-out
     */
    shouldSignOut(error) {
        return error.type === 'authentication' &&
            error.context?.action !== 'signin' &&
            error.context?.action !== 'signup';
    }
    /**
     * Get retry button text based on error type and mode
     */
    getRetryButtonText(error) {
        const mode = this.getCurrentMode();
        if (error.type === 'network') {
            return mode === 'chaos' ? 'Retry Chaos!' : mode === 'wholesome' ? 'Try Again ✨' : 'Retry';
        }
        return mode === 'chaos' ? 'Try Again!' : mode === 'wholesome' ? 'Give it Another Go 🌟' : 'Try Again';
    }
    /**
     * Utility delay function
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
export const errorService = new ErrorService();
