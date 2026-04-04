import { useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { errorService } from '../services/errorService';
export const useErrorHandler = () => {
    const { signOut } = useAuthStore();
    const handleError = useCallback((error, context) => {
        const appError = errorService.createError(error, context, context?.component, context?.action);
        // Log the error
        errorService.logError(appError);
        // Sign out if it's an auth error (except during signin/signup)
        if (errorService.shouldSignOut(appError)) {
            signOut();
        }
        return appError;
    }, [signOut]);
    const withRetry = useCallback(async (fn, config, context) => {
        return errorService.withRetry(fn, config, (attempt, error) => {
            console.log(`Retry attempt ${attempt} for ${context?.action || 'operation'}:`, error.message);
        });
    }, []);
    const getErrorMessage = useCallback((error) => {
        const appError = errorService.createError(error);
        return appError.userMessage;
    }, []);
    const getRetryButtonText = useCallback((error) => {
        return errorService.getRetryButtonText(error);
    }, []);
    return {
        handleError,
        withRetry,
        getErrorMessage,
        getRetryButtonText
    };
};
