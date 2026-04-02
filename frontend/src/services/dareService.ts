import type { Dare, DareLog, CompletionResult } from '../types';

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
    const response = await fetch(`${API_BASE}/dares/complete`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ dareId })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to complete dare');
    }

    return response.json();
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
