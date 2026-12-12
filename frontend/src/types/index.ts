export type Mode = 'chill' | 'chaos' | 'wholesome';

export interface User {
  id: string;
  onboardingCompleted?: boolean;
  displayName?: string
  email: string;
  currentMode: Mode;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  notificationsEnabled: boolean;
  lastActiveDate: string | null;
  createdAt: string;
  timezone?: string;
}

export interface Dare {
  id: string;
  text: string;
  detailText: string;
  mode: Mode;
}

export interface DareLog {
  id: string;
  userId: string;
  dareId: string;
  assignedDate: string;
  wasCompleted: boolean;
  completedAt: string | null;
  dare?: Dare;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface DareResponse {
  dare: Dare;
  isNew: boolean;
}

export interface CompletionResponse {
  success: boolean;
  streak: number;
  longestStreak: number;
}

export interface CompletionResult {
  streak: number;
  longestStreak: number;
  message?: string; // For offline completion messages
}

export interface UserStats {
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  completionRate: number;
}

export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface DareHistoryEntry {
 id: string; dareId: string; dareText: string; category: string; assignedDate: string; completedAt: string; mode: Mode;
}
