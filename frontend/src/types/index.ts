export type Mode = 'chill' | 'chaos' | 'wholesome';

export interface User {
  id: number;
  email: string;
  mode: Mode;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  notificationsEnabled: boolean;
  lastActiveDate: string | null;
  createdAt: string;
}

export interface Dare {
  id: number;
  text: string;
  detailText: string;
  mode: Mode;
}

export interface DareLog {
  id: number;
  userId: number;
  dareId: number;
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
