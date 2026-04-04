import type { Dare, DareLog, CompletionResult } from '../types';
import { storageService } from './storageService';

const API_BASE = '/api';

class DareService {
  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  async getTodaysDare(): Promise<{ dare: Dare; isNew: boolean }> {
    const response = await fetch(`${API_BASE}/dares/today`, {
      headers: this.getAuthHeaders()
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch today\'s dare');
    }

    return response.json();
  }

  async spinForNewDare(): Promise<Dare> {
    const response = await fetch(`${API_BASE}/dares/spin`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to spin for new dare');
    }

    const data = await response.json();
    return data.dare;
  }

  async completeDare(dareId: string): Promise<CompletionResult> {
    // Check if we're online
    if (!navigator.onLine) {
      // Queue the completion for later sync
      await storageService.queueOperation('completion', { dareId });
      
      // Return optimistic result (we'll need to get current streak from cache or estimate)
      const cachedStreak = await storageService.getFromCache<number>('currentStreak') || 0;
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
        const error = await response.json();
        throw new Error(error.error || 'Failed to complete dare');
      }

      const result = await response.json();
      
      // Cache the successful result
      await storageService.saveToCache('currentStreak', result.streak);
      await storageService.removeFromCache('pendingCompletion');
      
      return result;
    } catch (error) {
      // If we're online but the request failed, still queue it
      if (navigator.onLine) {
        await storageService.queueOperation('completion', { dareId });
      }
      throw error;
    }
  }

  async getDareHistory(limit: number = 20, offset: number = 0): Promise<{ history: DareLog[]; total: number }> {
    const response = await fetch(
      `${API_BASE}/users/history?limit=${limit}&offset=${offset}`,
      {
        headers: this.getAuthHeaders()
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch dare history');
    }

    return response.json();
  }
}

export const dareService = new DareService();
