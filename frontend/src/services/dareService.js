import { storageService } from './storageService';
import { errorService } from './errorService';
const API_BASE = 'http://localhost:5000/api';
class DareService {
    getAuthHeaders() {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` })
        };
    }
    async getTodaysDare() {
        try {
            const response = await fetch(`${API_BASE}/dares/today`, {
                headers: this.getAuthHeaders()
            });
            if (!response.ok) {
                const error = await response.json().catch(() => ({ error: 'Failed to fetch today\'s dare' }));
                throw errorService.createError(response, { action: 'getTodaysDare' });
            }
            return response.json();
        }
        catch (error) {
            throw errorService.createError(error, { action: 'getTodaysDare' });
        }
    }
    async spinForNewDare() {
        try {
            const response = await fetch(`${API_BASE}/dares/spin`, {
                method: 'POST',
                headers: this.getAuthHeaders()
            });
            if (!response.ok) {
                throw errorService.createError(response, { action: 'spinForNewDare' });
            }
            const data = await response.json();
            return data.dare;
        }
        catch (error) {
            throw errorService.createError(error, { action: 'spinForNewDare' });
        }
    }
    async completeDare(dareId) {
        // Check if we're online
        if (!navigator.onLine) {
            // Queue the completion for later sync
            await storageService.queueOperation('completion', { dareId });
            // Return optimistic result (we'll need to get current streak from cache or estimate)
            const cachedStreak = await storageService.getFromCache('currentStreak') || 0;
            const newStreak = cachedStreak + 1;
            // Cache the optimistic streak
            await storageService.saveToCache('currentStreak', newStreak);
            await storageService.saveToCache('pendingCompletion', { dareId, timestamp: Date.now() });
            return {
                streak: newStreak,
                longestStreak: Math.max(newStreak, cachedStreak),
                message: 'Completion queued for sync when online'
            };
        }
        try {
            const response = await fetch(`${API_BASE}/dares/complete`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ dareId })
            });
            if (!response.ok) {
                throw errorService.createError(response, { action: 'completeDare' });
            }
            const result = await response.json();
            // Cache the successful result
            await storageService.saveToCache('currentStreak', result.streak);
            await storageService.removeFromCache('pendingCompletion');
            return result;
        }
        catch (error) {
            // If we're online but the request failed, still queue it
            if (navigator.onLine) {
                await storageService.queueOperation('completion', { dareId });
            }
            throw errorService.createError(error, { action: 'completeDare' });
        }
    }
    async getDareHistory(limit = 20, offset = 0) {
        try {
            const response = await fetch(`${API_BASE}/users/history?limit=${limit}&offset=${offset}`, {
                headers: this.getAuthHeaders()
            });
            if (!response.ok) {
                throw errorService.createError(response, { action: 'getDareHistory' });
            }
            return response.json();
        }
        catch (error) {
            throw errorService.createError(error, { action: 'getDareHistory' });
        }
    }
    /**
     * Check if there's a pending completion that needs to be synced
     */
    async hasPendingCompletion() {
        const pending = await storageService.getFromCache('pendingCompletion');
        return !!pending;
    }
    /**
     * Get the current cached streak (for offline display)
     */
    async getCachedStreak() {
        return await storageService.getFromCache('currentStreak') || 0;
    }
    /**
     * Sync pending operations with the server
     */
    async syncPendingOperations() {
        if (!navigator.onLine) {
            return { success: 0, failed: 0 };
        }
        return await storageService.syncWithServer();
    }
    /**
     * Revert optimistic completion if sync fails
     */
    async revertOptimisticCompletion() {
        const pending = await storageService.getFromCache('pendingCompletion');
        if (pending) {
            // Revert the streak back
            const currentStreak = await storageService.getFromCache('currentStreak') || 0;
            if (currentStreak > 0) {
                await storageService.saveToCache('currentStreak', currentStreak - 1);
            }
            await storageService.removeFromCache('pendingCompletion');
        }
    }
}
export const dareService = new DareService();
