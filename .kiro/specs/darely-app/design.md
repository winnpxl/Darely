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


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid Sign-Up Creates User Account

*For any* valid email and password combination, submitting sign-up credentials should create a new user account in the database with a unique user ID.

**Validates: Requirements 1.2**

### Property 2: Invalid Sign-Up Displays Error

*For any* invalid credentials (malformed email, weak password, duplicate email), submitting sign-up should display a descriptive error message and not create a user account.

**Validates: Requirements 1.3**

### Property 3: Valid Sign-In Creates Session

*For any* existing user with valid credentials, signing in should create an authenticated session with a valid JWT token.

**Validates: Requirements 1.5**

### Property 4: Invalid Sign-In Displays Error

*For any* invalid sign-in attempt (wrong password, non-existent email), the system should display an authentication error and not create a session.

**Validates: Requirements 1.6**

### Property 5: Session Persistence Across Refreshes

*For any* authenticated session, refreshing the browser should maintain the session and keep the user authenticated.

**Validates: Requirements 1.7**

### Property 6: Sign-Out Terminates Session

*For any* active session, signing out should invalidate the session token and prevent further authenticated requests.

**Validates: Requirements 1.8**

### Property 7: New Day Assigns New Dare

*For any* user accessing the application on a new day (where no dare exists for current date), the system should automatically assign a new dare.

**Validates: Requirements 3.1, 3.5**

### Property 8: One Dare Per User Per Day

*For any* user and any specific date, the system should assign exactly one dare, ensuring uniqueness by user-date combination.

**Validates: Requirements 3.2**

### Property 9: Dare Matches User Mode

*For any* dare assignment (initial or spin), the assigned dare's mode should match the user's currently active mode.

**Validates: Requirements 3.3, 4.4**

### Property 10: Dare Persistence Until Change

*For any* assigned dare, it should remain the same dare when queried multiple times until either the day changes or the user spins for a new one.

**Validates: Requirements 3.6**

### Property 11: Spin Assigns Different Dare

*For any* current dare, spinning should assign a different dare (different dare ID) for the same day.

**Validates: Requirements 4.2, 4.3**

### Property 12: Unlimited Spins Allowed

*For any* user on any day, the system should allow an unlimited number of spin operations without restriction.

**Validates: Requirements 4.5**

### Property 13: Completion Records Timestamp

*For any* dare completion, the system should record a completion timestamp in the dare log entry.

**Validates: Requirements 5.2**

### Property 14: Completion Increments Streak

*For any* user completing a dare on a consecutive day (where last_active_date was yesterday), the current streak should increment by exactly 1.

**Validates: Requirements 5.3**

### Property 15: Consecutive Completions Maintain Streak

*For any* sequence of consecutive daily dare completions, the streak count should accumulate without reset.

**Validates: Requirements 5.4**

### Property 16: Missed Day Resets Streak

*For any* user whose last_active_date is more than one day in the past, the current streak should reset to 0 (or 1 on next completion).

**Validates: Requirements 5.5**

### Property 17: One Completion Per Dare Per Day

*For any* dare on any specific day, only the first completion attempt should succeed; subsequent attempts should be rejected or ignored.

**Validates: Requirements 5.8**

### Property 18: Mode Switch Updates Active Mode

*For any* user selecting a different mode, the user's current_mode field should update to the newly selected mode.

**Validates: Requirements 6.4**

### Property 19: Mode Switch Assigns New Dare

*For any* mode switch, the system should assign a new dare matching the newly selected mode's personality.

**Validates: Requirements 6.5**

### Property 20: Mode Persists Across Sessions

*For any* user's mode selection, signing out and signing back in should preserve the selected mode.

**Validates: Requirements 6.6**

### Property 21: Viewing Dare Marks Active State

*For any* dare that is viewed or accessed, the system should mark it as being in active state.

**Validates: Requirements 9.1**

### Property 22: Active State Persists Across Sessions

*For any* dare in active state, the active state should persist across browser refreshes and sign-out/sign-in cycles.

**Validates: Requirements 9.2**

### Property 23: Completion Transitions to Completed State

*For any* dare in active state, marking it complete should transition it from active state to completed state.

**Validates: Requirements 9.4**

### Property 24: New Day Clears Previous Active State

*For any* dare in active state from a previous day, when a new day begins, the active state should be cleared.

**Validates: Requirements 9.5**

### Property 25: Notification Toggle Updates Preference

*For any* user toggling notification settings, the notifications_enabled field should update to reflect the new preference.

**Validates: Requirements 11.3**

### Property 26: Preferences Persist Across Sessions

*For any* user preferences (notifications, mode, etc.), signing out and signing back in should preserve all preference values.

**Validates: Requirements 11.6**

### Property 27: System Theme Preference Detection

*For any* system dark mode preference setting, the application should detect and apply the corresponding theme (dark or light).

**Validates: Requirements 12.2, 12.3, 12.4**

### Property 28: Consistent Theme Across Screens

*For any* screen in the application, the applied theme (dark or light) should be consistent with the detected system preference.

**Validates: Requirements 12.5**

### Property 29: Daily Notifications When Permitted

*For any* user with notification permission granted and notifications_enabled = true, the system should send a daily notification at the configured time.

**Validates: Requirements 13.1**

### Property 30: Consistent Notification Timing

*For any* sequence of daily notifications for a user, they should be sent at the same time each day.

**Validates: Requirements 13.2**

### Property 31: Notifications Include Dare Content

*For any* notification sent, it should include dare-related content (dare text, reminder, or congratulations).

**Validates: Requirements 13.3**

### Property 32: Completion Triggers Congratulatory Notification

*For any* user who completes their dare, the system should send a congratulatory notification.

**Validates: Requirements 13.5**

### Property 33: Incomplete Dare Triggers Reminder

*For any* user who has not completed their dare by the reminder time, the system should send a reminder notification.

**Validates: Requirements 13.6**

### Property 34: No Notifications When Permission Denied

*For any* user with notification permission denied, the application should function normally without attempting to send notifications.

**Validates: Requirements 13.7**

### Property 35: Share Generates Content

*For any* completed dare, clicking share should generate shareable content containing dare information.

**Validates: Requirements 14.2**

### Property 36: Share Includes Dare Text

*For any* shareable content generated, it should include the completed dare's text.

**Validates: Requirements 14.3**

### Property 37: Share Includes Streak

*For any* shareable content generated, it should include the user's current streak count.

**Validates: Requirements 14.4**

### Property 38: Share Content Formatted for Social Media

*For any* shareable content, it should be formatted appropriately for social media platforms (proper length, hashtags, etc.).

**Validates: Requirements 14.6**

### Property 39: Share Without Authentication

*For any* share action, it should complete successfully without requiring additional social media authentication.

**Validates: Requirements 14.7**

### Property 40: Installed PWA Functions Correctly

*For any* PWA instance installed to home screen, all core functionality (dare assignment, completion, navigation) should work correctly.

**Validates: Requirements 15.3**

### Property 41: Online State Syncs Data

*For any* user action when network connectivity is available, data should synchronize with the backend within a reasonable time.

**Validates: Requirements 15.5**

### Property 42: Offline State Displays Cache

*For any* data request when network connectivity is unavailable, the system should display cached content if available.

**Validates: Requirements 15.6**

### Property 43: Network Error Shows User-Friendly Message

*For any* network error, the system should display a user-friendly error message (not technical stack traces).

**Validates: Requirements 16.1**

### Property 44: Auth Failure Shows Specific Error

*For any* authentication failure, the system should display a specific authentication error message.

**Validates: Requirements 16.2**

### Property 45: Data Load Failure Shows Error State

*For any* data loading failure, the system should display a loading error state with context about what failed.

**Validates: Requirements 16.3**

### Property 46: Failed Operations Provide Retry

*For any* failed operation, the system should provide a retry option to the user.

**Validates: Requirements 16.4**

### Property 47: Backend Unavailable Shows Offline Message

*For any* backend unavailability, the system should display an offline message indicating the service is unreachable.

**Validates: Requirements 16.5**

### Property 48: Errors Are Logged

*For any* error that occurs, the system should log the error with sufficient context for debugging.

**Validates: Requirements 16.6**

### Property 49: Data Persistence Round-Trip

*For any* user data, dare assignment, dare log entry, or session data, writing to the backend and then reading should return equivalent data.

**Validates: Requirements 17.1, 17.2, 17.3, 17.4**

### Property 50: Failed Sync Triggers Retry

*For any* synchronization failure, the system should automatically retry the operation.

**Validates: Requirements 17.6**

### Property 51: Data Consistency After Sync

*For any* data modified on the frontend, after successful synchronization, the backend should contain the same data values.

**Validates: Requirements 17.7**

### Property 52: Responsive Display Across Screen Widths

*For any* screen width between 320px and 1920px, the application should display correctly without horizontal scrolling or broken layouts.

**Validates: Requirements 19.2**

### Property 53: Touch Targets Meet Minimum Size

*For any* interactive element (button, link, input), the touch target should be at least 44x44 pixels for mobile accessibility.

**Validates: Requirements 19.3**

### Property 54: Typography Scales Responsively

*For any* text element, the font size should scale appropriately based on screen width and user preferences.

**Validates: Requirements 19.4**

### Property 55: Loading Indicators During Async Operations

*For any* asynchronous operation (API call, data fetch), a loading indicator should be displayed while the operation is in progress.

**Validates: Requirements 20.1, 20.3**

### Property 56: Loading Indicators Removed on Completion

*For any* asynchronous operation that completes (success or failure), the loading indicator should be removed.

**Validates: Requirements 20.4**

### Property 57: Static Assets Are Cached

*For any* static asset (images, CSS, JavaScript), it should be cached by the service worker for offline access and performance.

**Validates: Requirements 20.7**


## Error Handling

### Error Categories

**Authentication Errors:**
- Invalid credentials (wrong password, non-existent email)
- Expired session tokens
- Missing authentication headers
- Account already exists (duplicate email)

**Validation Errors:**
- Invalid email format
- Weak password (< 8 characters)
- Invalid mode selection
- Missing required fields

**Network Errors:**
- Connection timeout
- DNS resolution failure
- Server unreachable
- Request aborted

**Server Errors:**
- 500 Internal Server Error
- 503 Service Unavailable
- Database connection failures
- Unexpected server exceptions

**Data Errors:**
- Dare not found
- User not found
- Invalid date format
- Constraint violations (duplicate completion)

**Client Errors:**
- Service worker registration failure
- IndexedDB access denied
- Notification permission denied
- Cache storage quota exceeded

### Error Handling Strategies

**Frontend Error Handling:**

```typescript
// API Error Handler
async function handleApiError(error: ApiError): Promise<void> {
  // Log error for debugging
  console.error('API Error:', error)
  
  // Categorize and display user-friendly message
  if (error.status === 401) {
    // Authentication error - redirect to sign in
    clearAuthToken()
    navigate('/signin')
    showToast('Your session has expired. Please sign in again.')
  } else if (error.status === 404) {
    // Resource not found
    showToast('The requested resource was not found.')
  } else if (error.status >= 500) {
    // Server error
    showToast('Something went wrong on our end. Please try again.')
  } else if (error.status === 0) {
    // Network error
    showToast('Unable to connect. Check your internet connection.')
  } else {
    // Generic error
    showToast(error.message || 'An unexpected error occurred.')
  }
}

// Retry Logic
async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      if (attempt === maxRetries) throw error
      await sleep(delay * attempt) // Exponential backoff
    }
  }
  throw new Error('Max retries exceeded')
}
```

**Backend Error Handling:**

```typescript
// Express Error Middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  // Log error with context
  logger.error({
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    userId: req.user?.id
  })
  
  // Send appropriate response
  if (err instanceof ValidationError) {
    res.status(400).json({ error: err.message })
  } else if (err instanceof AuthenticationError) {
    res.status(401).json({ error: 'Authentication failed' })
  } else if (err instanceof NotFoundError) {
    res.status(404).json({ error: 'Resource not found' })
  } else {
    // Don't expose internal errors to client
    res.status(500).json({ error: 'Internal server error' })
  }
})
```

### Error Recovery Patterns

**Optimistic UI Updates:**
- Update UI immediately on user action
- Queue operation for backend sync
- If sync fails, revert UI and show error
- Provide retry option

**Graceful Degradation:**
- If notifications fail, app continues without them
- If profile stats fail to load, show cached data
- If dare history fails, show current dare only
- If theme detection fails, default to dark mode

**Offline Queue:**
- Store failed operations in IndexedDB
- Retry when connection restored
- Show pending operations indicator
- Allow user to view/cancel queued operations

**Session Recovery:**
- Detect expired token on any API call
- Attempt silent token refresh if refresh token available
- If refresh fails, redirect to sign in
- Preserve user's location for post-auth redirect

### User-Facing Error Messages

**Mode-Aware Error Messages:**

Chill Mode:
- "Hmm, something's not quite right. Want to try that again?"
- "No rush, but we couldn't connect. Check your internet?"
- "Oops, that didn't work. Give it another shot when you're ready."

Chaos Mode:
- "NOPE! That didn't work! Try again!"
- "Connection failed! RETRY NOW!"
- "Error! But you got this! Hit retry!"

Wholesome Mode:
- "Oh no, something went wrong. But it's okay! Let's try again together."
- "We couldn't connect right now. Take your time and try again when you're ready."
- "That didn't quite work, but we believe in you! Want to try once more?"

**Generic Fallback:**
- Use neutral, friendly tone when mode context unavailable
- Always provide actionable next steps
- Avoid technical jargon

## Testing Strategy

### Testing Approach

The Darely application requires a dual testing approach combining unit tests for specific examples and edge cases with property-based tests for universal correctness guarantees.

**Unit Testing:**
- Specific examples demonstrating correct behavior
- Edge cases and boundary conditions
- Integration points between components
- Error conditions and failure scenarios
- UI component rendering and interaction

**Property-Based Testing:**
- Universal properties that hold for all inputs
- Comprehensive input coverage through randomization
- Streak calculation logic across various scenarios
- Data persistence and synchronization
- Authentication and session management

### Property-Based Testing Configuration

**Library Selection:**
- **JavaScript/TypeScript**: fast-check (recommended)
- Minimum 100 iterations per property test
- Configurable seed for reproducible failures
- Shrinking support for minimal failing examples

**Test Tagging Convention:**
Each property test must include a comment referencing the design document property:

```typescript
// Feature: darely-app, Property 8: One Dare Per User Per Day
test('should assign exactly one dare per user per day', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.uuid(), // userId
      fc.date(), // date
      async (userId, date) => {
        // Test implementation
      }
    ),
    { numRuns: 100 }
  )
})
```

### Test Coverage by Component

**Authentication Service:**

Unit Tests:
- Sign up with valid credentials creates user
- Sign up with duplicate email returns error
- Sign in with valid credentials returns token
- Sign in with invalid password returns error
- Sign out clears session token

Property Tests:
- Property 1: Valid sign-up creates user account
- Property 2: Invalid sign-up displays error
- Property 3: Valid sign-in creates session
- Property 4: Invalid sign-in displays error
- Property 5: Session persistence across refreshes
- Property 6: Sign-out terminates session

**Dare Service:**

Unit Tests:
- First dare assignment for new user
- Dare assignment on new day
- Spin replaces current dare
- Completion marks dare as complete
- Duplicate completion is rejected

Property Tests:
- Property 7: New day assigns new dare
- Property 8: One dare per user per day
- Property 9: Dare matches user mode
- Property 10: Dare persistence until change
- Property 11: Spin assigns different dare
- Property 12: Unlimited spins allowed
- Property 13: Completion records timestamp
- Property 17: One completion per dare per day

**Streak Calculation:**

Unit Tests:
- First completion sets streak to 1
- Consecutive day completion increments streak
- Same day completion doesn't change streak
- Missed day resets streak to 0
- Longest streak updates when current exceeds it

Property Tests:
- Property 14: Completion increments streak
- Property 15: Consecutive completions maintain streak
- Property 16: Missed day resets streak

**Mode Management:**

Unit Tests:
- Default mode is 'chill'
- Mode switch updates user preference
- Mode switch triggers new dare assignment
- Invalid mode is rejected

Property Tests:
- Property 18: Mode switch updates active mode
- Property 19: Mode switch assigns new dare
- Property 20: Mode persists across sessions

**State Management:**

Unit Tests:
- Viewing dare marks it active
- Completing dare transitions to completed
- New day clears previous active state

Property Tests:
- Property 21: Viewing dare marks active state
- Property 22: Active state persists across sessions
- Property 23: Completion transitions to completed state
- Property 24: New day clears previous active state

**Notification Service:**

Unit Tests:
- Permission request shows browser prompt
- Subscription stores push endpoint
- Daily notification sent at configured time
- Congratulatory notification on completion
- Reminder notification for incomplete dare

Property Tests:
- Property 25: Notification toggle updates preference
- Property 29: Daily notifications when permitted
- Property 30: Consistent notification timing
- Property 31: Notifications include dare content
- Property 32: Completion triggers congratulatory notification
- Property 33: Incomplete dare triggers reminder
- Property 34: No notifications when permission denied

**Social Sharing:**

Unit Tests:
- Share button generates content
- Shared content includes dare text
- Shared content includes streak
- Share works without social auth

Property Tests:
- Property 35: Share generates content
- Property 36: Share includes dare text
- Property 37: Share includes streak
- Property 38: Share content formatted for social media
- Property 39: Share without authentication

**PWA and Offline:**

Unit Tests:
- Service worker registers successfully
- Manifest file is valid
- Install prompt appears appropriately
- Cached content loads offline
- Queued operations sync on reconnection

Property Tests:
- Property 40: Installed PWA functions correctly
- Property 41: Online state syncs data
- Property 42: Offline state displays cache
- Property 57: Static assets are cached

**Error Handling:**

Unit Tests:
- Network error shows user-friendly message
- Auth error redirects to sign in
- 404 error shows not found message
- 500 error shows server error message
- Retry button triggers operation retry

Property Tests:
- Property 43: Network error shows user-friendly message
- Property 44: Auth failure shows specific error
- Property 45: Data load failure shows error state
- Property 46: Failed operations provide retry
- Property 47: Backend unavailable shows offline message
- Property 48: Errors are logged

**Data Persistence:**

Unit Tests:
- User data saves to database
- Dare assignment saves to database
- Completion saves to dare log
- Session saves to database
- Failed sync retries operation

Property Tests:
- Property 49: Data persistence round-trip
- Property 50: Failed sync triggers retry
- Property 51: Data consistency after sync

**Responsive Design:**

Unit Tests:
- Mobile viewport (375px) renders correctly
- Tablet viewport (768px) renders correctly
- Desktop viewport (1920px) renders correctly
- Touch targets are minimum 44x44px
- Typography scales with viewport

Property Tests:
- Property 52: Responsive display across screen widths
- Property 53: Touch targets meet minimum size
- Property 54: Typography scales responsively

**Theme Support:**

Unit Tests:
- Dark mode is default
- System preference detection works
- Theme applies to all screens
- Theme toggle updates preference

Property Tests:
- Property 27: System theme preference detection
- Property 28: Consistent theme across screens

**Loading States:**

Unit Tests:
- Loading spinner shows during API call
- Loading spinner hides on success
- Loading spinner hides on error
- Multiple concurrent operations show loading

Property Tests:
- Property 55: Loading indicators during async operations
- Property 56: Loading indicators removed on completion

**Preferences:**

Property Tests:
- Property 26: Preferences persist across sessions

### Integration Testing

**End-to-End User Flows:**
1. Sign up → Onboarding → First dare assignment → Completion → Streak increment
2. Sign in → Spin for new dare → Mode switch → New dare assignment
3. Complete dare → Share completion → Social media integration
4. Miss day → Streak reset → New dare → Rebuild streak
5. Offline completion → Reconnect → Sync → Verify backend state

**API Integration Tests:**
- All endpoints return correct status codes
- Authentication middleware protects routes
- Request validation rejects invalid data
- Response format matches API contract
- Database transactions maintain consistency

### Performance Testing

**Load Testing:**
- 100 concurrent users signing in
- 1000 concurrent dare assignments
- 500 concurrent completions
- Database query performance under load

**Performance Benchmarks:**
- Home screen loads in < 2 seconds on 3G
- API response time < 500ms for 95th percentile
- Service worker cache hit rate > 80%
- Time to interactive < 3 seconds

### Accessibility Testing

**Manual Testing:**
- Screen reader navigation (NVDA, JAWS, VoiceOver)
- Keyboard-only navigation
- High contrast mode
- Text scaling to 200%

**Automated Testing:**
- axe-core accessibility checks
- ARIA attribute validation
- Color contrast ratios
- Focus management

### Test Execution

**Continuous Integration:**
- Run all unit tests on every commit
- Run property tests on every pull request
- Run integration tests before deployment
- Run performance tests weekly

**Test Reporting:**
- Code coverage target: 80% for critical paths
- Property test iterations: minimum 100
- Failed test notifications to team
- Performance regression alerts

### Test Data Management

**Test Fixtures:**
- Sample users with various streak states
- Sample dares for each mode
- Sample dare logs with completion history
- Sample sessions with various expiration states

**Data Generators (for property tests):**
```typescript
// User generator
const userGen = fc.record({
  id: fc.uuid(),
  email: fc.emailAddress(),
  currentStreak: fc.nat(365),
  longestStreak: fc.nat(365),
  currentMode: fc.constantFrom('chill', 'chaos', 'wholesome'),
  notificationsEnabled: fc.boolean()
})

// Dare generator
const dareGen = fc.record({
  id: fc.uuid(),
  text: fc.string({ minLength: 10, maxLength: 200 }),
  mode: fc.constantFrom('chill', 'chaos', 'wholesome')
})

// Date generator (within reasonable range)
const dateGen = fc.date({
  min: new Date('2024-01-01'),
  max: new Date('2025-12-31')
})
```

### Monitoring and Observability

**Production Monitoring:**
- Error rate tracking
- API latency monitoring
- User session duration
- Streak completion rates
- Notification delivery rates

**Logging:**
- Structured JSON logs
- Log levels: ERROR, WARN, INFO, DEBUG
- User action tracking (anonymized)
- Performance metrics
- Error stack traces

**Alerting:**
- Error rate exceeds 5%
- API latency exceeds 1 second
- Database connection failures
- Service worker registration failures
- Notification delivery failures

