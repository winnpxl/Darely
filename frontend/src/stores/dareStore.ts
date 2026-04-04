import { create } from 'zustand';
import type { Dare } from '../types';
import { dareService } from '../services/dareService';
import { errorService, AppError } from '../services/errorService';

interface DareState {
  currentDare: Dare | null;
  isLoading: boolean;
  isSpinning: boolean;
  isCompleting: boolean;
  error: AppError | null;
  isOffline: boolean;
  hasPendingSync: boolean;
  
  // Actions
  fetchTodaysDare: () => Promise<void>;
  spin: () => Promise<void>;
  complete: (dareId: string) => Promise<{ streak: number; longestStreak: number }>;
  setDare: (dare: Dare) => void;
  clearError: () => void;
  setOfflineStatus: (isOffline: boolean) => void;
  syncPendingOperations: () => Promise<void>;
}

export const useDareStore = create<DareState>((set, get) => ({
  currentDare: null,
  isLoading: false,
  isSpinning: false,
  isCompleting: false,
  error: null,
  isOffline: false,
  hasPendingSync: false,

  fetchTodaysDare: async () => {
    set({ isLoading: true, error: null });
    try {
      const { dare } = await dareService.getTodaysDare();
      set({ currentDare: dare, isLoading: false });
    } catch (error) {
      const appError = errorService.createError(error, { component: 'DareStore', action: 'fetchTodaysDare' });
      set({ 
        error: appError,
        isLoading: false 
      });
    }
  },

  spin: async () => {
    set({ isSpinning: true, error: null });
    try {
      const dare = await dareService.spinForNewDare();
      set({ currentDare: dare, isSpinning: false });
    } catch (error) {
      const appError = errorService.createError(error, { component: 'DareStore', action: 'spin' });
      set({ 
        error: appError,
        isSpinning: false 
      });
    }
  },

  complete: async (dareId: string) => {
    set({ isCompleting: true, error: null });
    try {
      const result = await dareService.completeDare(dareId);
      
      // Check if this was an offline completion
      const isOfflineCompletion = !navigator.onLine || result.message?.includes('queued');
      
      set({ 
        isCompleting: false,
        hasPendingSync: isOfflineCompletion || get().hasPendingSync
      });
      
      return { streak: result.streak, longestStreak: result.longestStreak };
    } catch (error) {
      const appError = errorService.createError(error, { component: 'DareStore', action: 'complete' });
      set({ 
        error: appError,
        isCompleting: false 
      });
      throw appError;
    }
  },

  setDare: (dare: Dare) => {
    set({ currentDare: dare });
  },

  clearError: () => {
    set({ error: null });
  },

  setOfflineStatus: (isOffline: boolean) => {
    set({ isOffline });
    
    // If we just came back online and have pending sync, trigger sync
    if (!isOffline && get().hasPendingSync) {
      get().syncPendingOperations();
    }
  },

  syncPendingOperations: async () => {
    try {
      const result = await dareService.syncPendingOperations();
      
      if (result.failed > 0) {
        // Some operations failed, revert optimistic updates
        await dareService.revertOptimisticCompletion();
        const appError = errorService.createError(
          'Some changes could not be synced. Please try again.',
          { component: 'DareStore', action: 'syncPendingOperations' }
        );
        set({ 
          error: appError,
          hasPendingSync: true 
        });
      } else {
        set({ hasPendingSync: false });
      }
    } catch (error) {
      const appError = errorService.createError(error, { component: 'DareStore', action: 'syncPendingOperations' });
      set({ 
        error: appError,
        hasPendingSync: true 
      });
    }
  }
}));
