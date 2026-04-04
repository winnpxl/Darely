import { create } from 'zustand';
import { authService } from '../services/authService';
import type { User } from '../types';

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  signOut: () => Promise<void>; // Alias for logout
  verifyAuth: () => Promise<void>;
  setUser: (user: User) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  user: null,
  token: null,
  loading: true,
  error: null,

  login: async (email: string, password: string) => {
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
    } catch (error) {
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

  signup: async (email: string, password: string) => {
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
    } catch (error) {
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
    } finally {
      set({
        isAuthenticated: false,
        user: null,
        token: null,
        error: null,
      });
    }
  },

  signOut: async () => {
    return get().logout();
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
      } else {
        set({
          isAuthenticated: false,
          user: null,
          token: null,
          loading: false,
        });
      }
    } catch (error) {
      set({
        isAuthenticated: false,
        user: null,
        token: null,
        loading: false,
      });
    }
  },

  setUser: (user: User) => {
    set({ user });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  clearError: () => {
    set({ error: null });
  },
}));
