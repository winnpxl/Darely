# Design Document: Darely App

## Overview

Darely is a mobile-first Progressive Web Application (PWA) that delivers daily micro-challenges to users through a personality-driven experience. The system combines gamification mechanics (streaks, completion tracking) with authentic, conversational microcopy to encourage consistent daily engagement and habit formation.

The application follows a client-server architecture with a React-based frontend, RESTful backend API, persistent database storage, and push notification service. The design emphasizes simplicity, performance, and offline-first capabilities while maintaining data consistency across sessions and devices.

### Core User Flow

1. User authenticates (sign up or sign in)
2. First-time users complete 3-screen onboarding
3. System assigns daily dare based on selected mode
4. User can spin for different dare or complete current dare
5. Completion increments streak; missed days reset streak
6. User can view profile statistics and history
7. Daily notifications remind users to maintain streaks

### Key Design Principles

- **Mobile-first**: Optimized for touch interaction and mobile networks
- **Offline-capable**: Service worker enables core functionality without connectivity
- **Personality-driven**: Three distinct modes (Chill, Chaos, Wholesome) influence tone and content
- **Streak-focused**: Primary motivation mechanism through consecutive completion tracking
- **Minimal friction**: One dare per day, unlimited spins, simple completion flow

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph Client["Client Layer (PWA)"]
        UI[React UI Components]
        State[State Management]
        SW[Service Worker]
        Cache[Local Cache/IndexedDB]
    end
    
    subgraph API["API Layer"]
        REST[REST API Gateway]
        Auth[Authentication Service]
        Dare[Dare Service]
        Notif[Notification Service]
    end
    
    subgraph Data["Data Layer"]
        DB[(PostgreSQL Database)]
        Push[Push Notification Provider]
    end
    
    UI --> State
    State --> SW
    SW --> Cache
    State --> REST
    REST --> Auth
    REST --> Dare
    REST --> Notif
    Auth --> DB
    Dare --> DB
    Notif --> DB
    Notif --> Push
```

### Technology Stack

**Frontend:**
- React 18+ with hooks for UI components
- React Router for navigation
- Context API or Zustand for state management
- Tailwind CSS for styling with dark mode support
- Workbox for service worker and PWA capabilities
- IndexedDB for offline data persistence

**Backend:**
- Node.js with Express or similar framework
- JWT for authentication tokens
- RESTful API design
- PostgreSQL for relational data storage
- Web Push API for notifications
- CORS configuration for PWA access

**Infrastructure:**
- HTTPS required for PWA and push notifications
- CDN for static asset delivery
- Database connection pooling
- Rate limiting for API endpoints

### Component Architecture

```mermaid
graph LR
    subgraph Screens
        Home[Home Screen]
        Detail[Challenge Detail]
        Profile[Profile Screen]
        Settings[Settings Screen]
        Onboard[Onboarding Flow]
        Auth[Auth Screens]
    end
    
    subgraph Shared
        Nav[Navigation]
        Button[Button Components]
        Loading[Loading States]
        Error[Error States]
    end
    
    subgraph Services
        API[API Client]
        AuthSvc[Auth Service]
        DareSvc[Dare Service]
        NotifSvc[Notification Service]
        StorageSvc[Storage Service]
    end
    
    Home --> Nav
    Home --> Button
    Home --> DareSvc
    Detail --> DareSvc
    Profile --> DareSvc
    Settings --> AuthSvc
    Settings --> NotifSvc
    API --> AuthSvc
    API --> DareSvc
    API --> NotifSvc
    StorageSvc --> API
```

## Components and Interfaces

### Frontend Components

#### Screen Components

**HomeScreen**
- Displays current dare, streak count, active mode
- Provides spin button and completion button
- Shows loading states during dare assignment
- Navigates to Challenge Detail, Profile, Settings

**ChallengeDetailScreen**
- Shows full dare description and context
- Displays completion button
- Maintains mode personality in presentation
- Provides back navigation to Home

**ProfileScreen**
- Displays current streak, longest streak, total completions
- Shows dare history with completion dates
- Provides back navigation to Home

**SettingsScreen**
- Shows notification preferences toggle
- Displays account information
- Provides sign-out button
- Persists preferences to backend

**OnboardingFlow**
- Three-screen carousel explaining concept, streaks, modes
- Requests notification permission after completion
- Skippable with navigation to Home

**AuthScreens (SignIn/SignUp)**
- Email and password input forms
- Validation and error display
- Navigation between sign in and sign up

#### Shared Components

**Button**
- Primary, secondary, and tertiary variants
- Loading state support
- Touch-optimized sizing (min 44x44px)
- Mode-aware styling

**LoadingSpinner**
- Consistent loading indicator
- Mode-aware theming

**ErrorMessage**
- User-friendly error display
- Retry action support
- Mode-aware personality in messaging

**ModeSelector**
- Toggle between Chill, Chaos, Wholesome
- Visual indication of active mode
- Triggers dare reassignment on change

**StreakDisplay**
- Prominent streak counter
- Visual celebration for milestones
- Animated updates on completion

### Backend API Endpoints

#### Authentication Endpoints

```
POST /api/auth/signup
Request: { email: string, password: string }
Response: { userId: string, token: string, user: User }

POST /api/auth/signin
Request: { email: string, password: string }
Response: { userId: string, token: string, user: User }

POST /api/auth/signout
Headers: { Authorization: Bearer <token> }
Response: { success: boolean }

GET /api/auth/verify
Headers: { Authorization: Bearer <token> }
Response: { valid: boolean, user: User }
```

#### Dare Endpoints

```
GET /api/dares/today
Headers: { Authorization: Bearer <token> }
Response: { dare: Dare, isNew: boolean }

POST /api/dares/spin
Headers: { Authorization: Bearer <token> }
Request: { mode: string }
Response: { dare: Dare }

POST /api/dares/complete
Headers: { Authorization: Bearer <token> }
Request: { dareId: string }
Response: { success: boolean, streak: number, dareLog: DareLog }
```

#### User Endpoints

```
GET /api/users/profile
Headers: { Authorization: Bearer <token> }
Response: { user: User, stats: UserStats }

PATCH /api/users/preferences
Headers: { Authorization: Bearer <token> }
Request: { mode?: string, notificationsEnabled?: boolean }
Response: { user: User }

GET /api/users/history
Headers: { Authorization: Bearer <token> }
Query: { limit?: number, offset?: number }
Response: { history: DareLog[], total: number }
```

#### Notification Endpoints

```
POST /api/notifications/subscribe
Headers: { Authorization: Bearer <token> }
Request: { subscription: PushSubscription }
Response: { success: boolean }

DELETE /api/notifications/unsubscribe
Headers: { Authorization: Bearer <token> }
Response: { success: boolean }
```

### Service Layer Interfaces

#### AuthService

```typescript
interface AuthService {
  signUp(email: string, password: string): Promise<AuthResult>
  signIn(email: string, password: string): Promise<AuthResult>
  signOut(): Promise<void>
  verifyToken(): Promise<User | null>
  getToken(): string | null
  setToken(token: string): void
  clearToken(): void
}
```

#### DareService

```typescript
interface DareService {
  getTodaysDare(): Promise<Dare>
  spinForNewDare(mode: string): Promise<Dare>
  completeDare(dareId: string): Promise<CompletionResult>
  getDareHistory(limit?: number, offset?: number): Promise<DareLog[]>
}
```

#### NotificationService

```typescript
interface NotificationService {
  requestPermission(): Promise<NotificationPermission>
  subscribe(subscription: PushSubscription): Promise<void>
  unsubscribe(): Promise<void>
  getPermissionStatus(): NotificationPermission
}
```

#### StorageService

```typescript
interface StorageService {
  saveToCache(key: string, data: any): Promise<void>
  getFromCache(key: string): Promise<any | null>
  clearCache(): Promise<void>
  syncWithServer(): Promise<void>
}
```

## Data Models

### User

```typescript
interface User {
  id: string                    // UUID primary key
  email: string                 // Unique, indexed
  passwordHash: string          // Bcrypt hashed
  currentStreak: number         // Default 0
  longestStreak: number         // Default 0
  totalCompletions: number      // Default 0
  currentMode: Mode             // Default 'chill'
  notificationsEnabled: boolean // Default false
  onboardingCompleted: boolean  // Default false
  createdAt: Date
  updatedAt: Date
  lastActiveDate: Date | null   // For streak calculation
}

type Mode = 'chill' | 'chaos' | 'wholesome'
```

### Dare

```typescript
interface Dare {
  id: string                    // UUID primary key
  text: string                  // The dare description
  detailText: string | null     // Extended description/context
  mode: Mode                    // Which mode this dare belongs to
  category: string | null       // Optional categorization
  createdAt: Date
}
```

### DareLog

```typescript
interface DareLog {
  id: string                    // UUID primary key
  userId: string                // Foreign key to User
  dareId: string                // Foreign key to Dare
  assignedDate: Date            // Date dare was assigned
  completedAt: Date | null      // Null if not completed
  wasCompleted: boolean         // Default false
  modeAtCompletion: Mode        // Mode when dare was assigned
  createdAt: Date
}
```

### UserSession

```typescript
interface UserSession {
  id: string                    // UUID primary key
  userId: string                // Foreign key to User
  token: string                 // JWT token
  expiresAt: Date
  createdAt: Date
  lastAccessedAt: Date
}
```

### PushSubscription (stored)

```typescript
interface StoredPushSubscription {
  id: string                    // UUID primary key
  userId: string                // Foreign key to User
  endpoint: string              // Push service endpoint
  keys: {
    p256dh: string
    auth: string
  }
  createdAt: Date
}
```

### Database Schema

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  total_completions INTEGER DEFAULT 0,
  current_mode VARCHAR(20) DEFAULT 'chill',
  notifications_enabled BOOLEAN DEFAULT false,
  onboarding_completed BOOLEAN DEFAULT false,
  last_active_date DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE dares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text TEXT NOT NULL,
  detail_text TEXT,
  mode VARCHAR(20) NOT NULL,
  category VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE dare_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dare_id UUID NOT NULL REFERENCES dares(id),
  assigned_date DATE NOT NULL,
  completed_at TIMESTAMP,
  was_completed BOOLEAN DEFAULT false,
  mode_at_completion VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, assigned_date)
);

CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  last_accessed_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL,
  p256dh_key TEXT NOT NULL,
  auth_key TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, endpoint)
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_dare_logs_user_date ON dare_logs(user_id, assigned_date);
CREATE INDEX idx_dare_logs_user_completed ON dare_logs(user_id, was_completed);
CREATE INDEX idx_dares_mode ON dares(mode);
CREATE INDEX idx_sessions_token ON user_sessions(token);
CREATE INDEX idx_sessions_user ON user_sessions(user_id);
```

### State Management

#### Application State Structure

```typescript
interface AppState {
  auth: AuthState
  dare: DareState
  user: UserState
  ui: UIState
}

interface AuthState {
  isAuthenticated: boolean
  user: User | null
  token: string | null
  loading: boolean
  error: string | null
}

interface DareState {
  currentDare: Dare | null
  isSpinning: boolean
  isCompleting: boolean
  error: string | null
}

interface UserState {
  profile: User | null
  stats: UserStats | null
  history: DareLog[]
  loading: boolean
  error: string | null
}

interface UIState {
  theme: 'light' | 'dark'
  isOnboarding: boolean
  activeScreen: string
  showModeSelector: boolean
}

interface UserStats {
  currentStreak: number
  longestStreak: number
  totalCompletions: number
  completionRate: number
  streakHistory: StreakHistoryEntry[]
}

interface StreakHistoryEntry {
  date: Date
  completed: boolean
}
```


## Business Logic

### Dare Assignment Logic

**Daily Dare Assignment:**
1. Check if user has a dare for current date (query dare_logs by user_id and assigned_date)
2. If no dare exists for today:
   - Select random dare from dares table filtered by user's current_mode
   - Create dare_log entry with assigned_date = today, was_completed = false
   - Return dare to user
3. If dare exists for today, return existing dare from dare_log

**Spin Logic:**
1. User requests new dare via spin action
2. Query current dare_log for today
3. Select new random dare from dares table filtered by current_mode, excluding current dare_id
4. Update dare_log entry: replace dare_id with new dare, keep assigned_date
5. Return new dare to user
6. No limit on spins per day

### Streak Calculation Logic

**Completion Flow:**
1. User marks dare as complete
2. Update dare_log: set was_completed = true, completed_at = now()
3. Update user.last_active_date = today
4. Calculate streak:
   - If last_active_date was yesterday: increment current_streak by 1
   - If last_active_date was today: no change (already completed today)
   - If last_active_date was before yesterday: reset current_streak to 1
5. If current_streak > longest_streak: update longest_streak
6. Increment total_completions by 1
7. Return updated streak and completion confirmation

**Daily Streak Check (Background Job):**
1. Run daily at midnight (or when user opens app)
2. For each user where last_active_date < yesterday:
   - Set current_streak = 0
   - User has broken their streak
3. This ensures streaks reset when users miss days

**Edge Cases:**
- User completes dare multiple times same day: ignore subsequent completions
- User completes dare after midnight: counts for new day
- User changes timezone: use server time for consistency

### Mode Switching Logic

**Mode Change Flow:**
1. User selects new mode from mode selector
2. Update user.current_mode in database
3. Check if user has dare for today:
   - If yes: assign new dare matching new mode (same as spin logic)
   - If no: assign dare matching new mode (normal assignment)
4. Return new dare to user
5. Mode persists across sessions

**Mode Personality Mapping:**
- **Chill**: Relaxed, low-pressure dares (e.g., "Take 5 deep breaths", "Stretch for 2 minutes")
- **Chaos**: Spontaneous, energetic dares (e.g., "Text a random contact 'hey'", "Do 10 jumping jacks right now")
- **Wholesome**: Kind, community-focused dares (e.g., "Compliment someone", "Send a thank you message")

### Notification Logic

**Daily Reminder Notification:**
1. Scheduled job runs at configured time (e.g., 9 AM user local time)
2. For each user with notifications_enabled = true:
   - Check if dare completed today (dare_log.was_completed for today)
   - If not completed: send reminder notification with mode-appropriate copy
   - If completed: send congratulatory notification
3. Notification copy examples:
   - Chill: "Hey, your dare is waiting whenever you're ready ✨"
   - Chaos: "GO GO GO! Your dare isn't gonna complete itself! 🔥"
   - Wholesome: "You've got this! Your daily dare is ready 💛"

**Completion Notification:**
1. Immediately after user completes dare
2. Send congratulatory notification
3. Include current streak in message
4. Examples:
   - "Nice! 5-day streak going strong 🎉"
   - "You did it! Keep that momentum 🌟"

**Streak Break Warning:**
1. If user hasn't completed dare by 8 PM
2. Send gentle reminder about streak
3. Example: "Don't break your 10-day streak! Quick dare waiting 💪"

### Authentication and Session Management

**Sign Up Flow:**
1. Validate email format and password strength (min 8 chars)
2. Check if email already exists
3. Hash password with bcrypt (salt rounds: 10)
4. Create user record with defaults
5. Generate JWT token (expires in 30 days)
6. Create session record
7. Return token and user data

**Sign In Flow:**
1. Validate email and password provided
2. Query user by email
3. Compare password with stored hash using bcrypt
4. If valid: generate new JWT token, create session
5. If invalid: return authentication error
6. Return token and user data

**Session Verification:**
1. Extract JWT from Authorization header
2. Verify token signature and expiration
3. Query session by token
4. Update last_accessed_at
5. Return user data if valid

**Token Expiration:**
- JWT expires after 30 days
- Frontend stores token in localStorage
- On app load, verify token with backend
- If expired, redirect to sign in

### Offline Behavior

**Offline Data Access:**
1. Service worker intercepts network requests
2. For GET requests: return cached data if available
3. For POST/PATCH requests: queue in IndexedDB
4. Display offline indicator in UI

**Sync on Reconnection:**
1. Detect network reconnection
2. Process queued operations from IndexedDB in order
3. Sync user data, dare assignments, completions
4. Resolve conflicts (server data wins for most fields)
5. Update UI with synced data

**Offline Completion:**
1. User completes dare while offline
2. Store completion in IndexedDB with pending flag
3. Display optimistic UI update (show completion, increment streak)
4. On reconnection: sync completion to server
5. If sync fails: revert UI, show error

### Data Validation

**Email Validation:**
- Format: RFC 5322 compliant
- Max length: 255 characters
- Must be unique in database

**Password Validation:**
- Min length: 8 characters
- Max length: 128 characters
- Must contain at least one letter and one number (recommended)

**Dare Text Validation:**
- Min length: 10 characters
- Max length: 200 characters for main text
- Max length: 500 characters for detail text

**Mode Validation:**
- Must be one of: 'chill', 'chaos', 'wholesome'
- Case-insensitive, normalized to lowercase

