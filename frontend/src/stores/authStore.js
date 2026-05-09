import { create } from 'zustand';
import { authService } from '../services/authService';
export const useAuthStore = create((set) => ({
    isAuthenticated: false,
    user: null,
    token: null,
    loading: true,
    error: null,
    login: async (email, password) => {
        try {
            set({ loading: true, error: null });
            const response = await authService.signIn(email, password);
            set({
                isAuthenticated: true,
                user: response.user,
                token: response.token,
                loading: false,
                error: null,
            });
        }
        catch (error) {
            set({
                isAuthenticated: false,
                user: null,
                token: null,
                loading: false,
                error: error instanceof Error ? error.message : 'Login failed',
            });
            throw error;
        }
    },
    signup: async (email, password) => {
        try {
            set({ loading: true, error: null });
            const response = await authService.signUp(email, password);
            set({
                isAuthenticated: true,
                user: response.user,
                token: response.token,
                loading: false,
                error: null,
            });
        }
        catch (error) {
            set({
                isAuthenticated: false,
                user: null,
                token: null,
                loading: false,
                error: error instanceof Error ? error.message : 'Signup failed',
            });
            throw error;
        }
    },
    logout: async () => {
        try {
            await authService.signOut();
        }
        finally {
            set({
                isAuthenticated: false,
                user: null,
                token: null,
                error: null,
            });
        }
    },
    verifyAuth: async () => {
        try {
            set({ loading: true });
            const response = await authService.verifyToken();
            if (response) {
                set({
                    isAuthenticated: true,
                    user: response.user,
                    token: response.token,
                    loading: false,
                });
            }
            else {
                set({
                    isAuthenticated: false,
                    user: null,
                    token: null,
                    loading: false,
                });
            }
        }
        catch (error) {
            set({
                isAuthenticated: false,
                user: null,
                token: null,
                loading: false,
            });
        }
    },
    setUser: (user) => {
        set({ user });
    },
    setError: (error) => {
        set({ error });
    },
    clearError: () => {
        set({ error: null });
    },
}));
