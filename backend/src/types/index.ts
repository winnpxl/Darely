// User types
export interface User {
  id: string
  displayName?: string
  email: string
  passwordHash: string
  currentStreak: number
  longestStreak: number
  totalCompletions: number
  currentMode: Mode
  notificationsEnabled: boolean
  onboardingCompleted: boolean
  timezone?: string
  createdAt: Date
  updatedAt: Date
  lastActiveDate: Date | null
}

export type Mode = 'chill' | 'chaos' | 'wholesome'

// User session types
export interface UserSession {
  id: string
  userId: string
  token: string
  expiresAt: Date
  createdAt: Date
  lastAccessedAt: Date
}

// Auth result types
export interface AuthResult {
  userId: string
  token: string
  user: Omit<User, 'passwordHash'>
}

// Request types with authenticated user
export interface AuthenticatedRequest extends Request {
  userId?: string
  user?: Omit<User, 'passwordHash'>
}

// Dare types
export interface Dare {
  id: string
  text: string
  detailText: string | null
  mode: Mode
  category: string | null
  createdAt: Date
}

// Dare log types
export interface DareLog {
  id: string
  userId: string
  dareId: string
  assignedDate: Date
  completedAt: Date | null
  wasCompleted: boolean
  modeAtCompletion: Mode
  createdAt: Date
}

// Dare assignment result
export interface DareAssignmentResult {
  dare: Dare
  isNew: boolean
}

// User stats
export interface UserStats {
  currentStreak: number
  longestStreak: number
  totalCompletions: number
  completionRate: number
}
