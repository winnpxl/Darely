import { User, Mode } from '../types';

const API_BASE = '/api';

export const userService = {
  async updatePreferences(preferences: { displayName?: string; onboardingCompleted?: boolean; mode?: Mode; notificationsEnabled?: boolean; timezone?: string }): Promise<User> {
    const token = localStorage.getItem('token');
    const fullPreferences = {
      ...preferences,
      timezone: preferences.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
    const response = await fetch(`${API_BASE}/users/preferences`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(fullPreferences),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to update preferences');
    }

    const data = await response.json();
    return data.user;
  },
};
