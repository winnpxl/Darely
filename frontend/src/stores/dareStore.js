import { create } from 'zustand';
import { dareService } from '../services/dareService';
export const useDareStore = create((set) => ({
    currentDare: null,
    isLoading: false,
    isSpinning: false,
    isCompleting: false,
    error: null,
    fetchTodaysDare: async () => {
        set({ isLoading: true, error: null });
        try {
            const { dare } = await dareService.getTodaysDare();
            set({ currentDare: dare, isLoading: false });
        }
        catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch dare',
                isLoading: false
            });
        }
    },
    spin: async () => {
        set({ isSpinning: true, error: null });
        try {
            const dare = await dareService.spinForNewDare();
            set({ currentDare: dare, isSpinning: false });
        }
        catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to spin for new dare',
                isSpinning: false
            });
        }
    },
    complete: async (dareId) => {
        set({ isCompleting: true, error: null });
        try {
            const result = await dareService.completeDare(dareId);
            set({ isCompleting: false });
            return { streak: result.streak };
        }
        catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to complete dare',
                isCompleting: false
            });
            throw error;
        }
    },
    setDare: (dare) => {
        set({ currentDare: dare });
    },
    clearError: () => {
        set({ error: null });
    }
}));
