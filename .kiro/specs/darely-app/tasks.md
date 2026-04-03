# Implementation Plan: Darely App

## Overview

This implementation plan breaks down the Darely app into discrete, incremental coding tasks. The app is a Progressive Web Application (PWA) with a React frontend, Node.js/Express backend, and PostgreSQL database. Implementation follows a bottom-up approach: database and backend first, then frontend components, then PWA capabilities, and finally integration and testing.

The design uses TypeScript throughout, with React 18+ for the frontend, Express for the backend, and PostgreSQL for data persistence. Each task builds on previous work, ensuring no orphaned code and continuous integration.

## Tasks

- [x] 1. Project setup and infrastructure
  - [x] 1.1 Initialize monorepo structure with frontend and backend workspaces
    - Create root package.json with workspaces for `frontend` and `backend`
    - Set up TypeScript configuration for both workspaces
    - Configure ESLint and Prettier for code quality
    - _Requirements: 19.1, 20.5_
  
  - [x] 1.2 Set up PostgreSQL database and schema
    - Create database initialization script with all tables (users, dares, dare_logs, user_sessions, push_subscriptions)
    - Add indexes as specified in design (email, user_date, mode, token)
    - Create seed data script with sample dares for all three modes
    - _Requirements: 17.1, 17.2, 17.3, 17.4_
  
  - [x] 1.3 Configure backend Express server with middleware
    - Initialize Express app with CORS, JSON body parser, and error handling middleware
    - Set up database connection pooling with pg library
    - Configure JWT secret and environment variables
    - Add request logging middleware
    - _Requirements: 1.1, 16.6_

- [x] 2. Backend authentication and session management
  - [x] 2.1 Implement user authentication endpoints
    - Create POST /api/auth/signup endpoint with email/password validation
    - Create POST /api/auth/signin endpoint with bcrypt password verification
    - Create POST /api/auth/signout endpoint to invalidate sessions
    - Create GET /api/auth/verify endpoint for token validation
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.8_
  
  - [x]* 2.2 Write property tests for authentication
    - **Property 1: Valid sign-up creates user account**
    - **Validates: Requirements 1.2**
  
  - [x]* 2.3 Write property tests for authentication errors
    - **Property 2: Invalid sign-up displays error**
    - **Validates: Requirements 1.3**
  
  - [x]* 2.4 Write property tests for sign-in
    - **Property 3: Valid sign-in creates session**
    - **Validates: Requirements 1.5**
  
  - [x]* 2.5 Write property tests for sign-in errors
    - **Property 4: Invalid sign-in displays error**
    - **Validates: Requirements 1.6**
  
  - [x] 2.6 Implement JWT middleware for protected routes
    - Create authentication middleware to verify JWT tokens
    - Extract user ID from token and attach to request object
    - Handle expired tokens and invalid signatures
    - _Requirements: 1.7_
  
  - [x]* 2.7 Write property tests for session management
    - **Property 5: Session persistence across refreshes**
    - **Property 6: Sign-out terminates session**
    - **Validates: Requirements 1.7, 1.8**

- [x] 3. Backend dare assignment and management
  - [x] 3.1 Implement dare assignment logic
    - Create service function to check for existing dare for current date
    - Implement random dare selection filtered by mode
    - Create dare_log entry for new assignments
    - Handle timezone considerations using server time
    - _Requirements: 3.1, 3.2, 3.3, 3.5, 3.6_
  
  - [x] 3.2 Implement GET /api/dares/today endpoint
    - Query dare_logs for user's dare on current date
    - If no dare exists, trigger assignment logic
    - Return dare with isNew flag
    - _Requirements: 3.1, 3.5_
  
  - [x]* 3.3 Write property tests for dare assignment
    - **Property 7: New day assigns new dare**
    - **Property 8: One dare per user per day**
    - **Property 9: Dare matches user mode**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.5_
  
  - [x] 3.4 Implement POST /api/dares/spin endpoint
    - Query current dare for today
    - Select new random dare excluding current dare_id
    - Update dare_log with new dare_id
    - Return new dare
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  
  - [x]* 3.5 Write property tests for spin functionality
    - **Property 11: Spin assigns different dare**
    - **Property 12: Unlimited spins allowed**
    - **Validates: Requirements 4.2, 4.3, 4.5_

- [x] 4. Backend streak calculation and completion
  - [x] 4.1 Implement streak calculation logic
    - Create service function to calculate streak based on last_active_date
    - Handle consecutive day logic (yesterday → increment)
    - Handle missed day logic (before yesterday → reset to 1)
    - Handle same day logic (today → no change)
    - Update longest_streak when current exceeds it
    - _Requirements: 5.3, 5.4, 5.5_
  
  - [x] 4.2 Implement POST /api/dares/complete endpoint
    - Update dare_log: set was_completed = true, completed_at = now()
    - Update user: last_active_date = today, increment total_completions
    - Call streak calculation logic and update current_streak
    - Return updated streak and completion confirmation
    - Prevent duplicate completions for same dare
    - _Requirements: 5.1, 5.2, 5.3, 5.8_
  
  - [x]* 4.3 Write property tests for completion and streaks
    - **Property 13: Completion records timestamp**
    - **Property 14: Completion increments streak**
    - **Property 15: Consecutive completions maintain streak**
    - **Property 16: Missed day resets streak**
    - **Property 17: One completion per dare per day**
    - **Validates: Requirements 5.2, 5.3, 5.4, 5.5, 5.8_

- [x] 5. Backend user profile and preferences
  - [x] 5.1 Implement GET /api/users/profile endpoint
    - Query user data with current stats
    - Calculate completion rate from total_completions and account age
    - Return user profile with statistics
    - _Requirements: 10.1, 10.2, 10.3, 10.4_
  
  - [x] 5.2 Implement GET /api/users/history endpoint
    - Query dare_logs for user with pagination (limit, offset)
    - Join with dares table to include dare text
    - Return history with completion dates
    - _Requirements: 10.5, 10.6_
  
  - [x] 5.3 Implement PATCH /api/users/preferences endpoint
    - Update user mode, notifications_enabled, or other preferences
    - Validate mode is one of: chill, chaos, wholesome
    - Return updated user object
    - _Requirements: 6.4, 11.2, 11.3, 11.6_
  
  - [x]* 5.4 Write property tests for preferences
    - **Property 18: Mode switch updates active mode**
    - **Property 20: Mode persists across sessions**
    - **Property 25: Notification toggle updates preference**
    - **Property 26: Preferences persist across sessions**
    - **Validates: Requirements 6.4, 6.6, 11.3, 11.6_

- [x] 6. Backend mode switching with dare reassignment
  - [x] 6.1 Implement mode switch logic with dare reassignment
    - When mode changes via PATCH /api/users/preferences, check for today's dare
    - If dare exists for today, assign new dare matching new mode (like spin)
    - If no dare for today, normal assignment will handle it
    - Return new dare in response
    - _Requirements: 6.4, 6.5_
  
  - [x]* 6.2 Write property test for mode switch dare assignment
    - **Property 19: Mode switch assigns new dare**
    - **Validates: Requirements 6.5_

- [x] 7. Backend notification subscription management
  - [x] 7.1 Implement POST /api/notifications/subscribe endpoint
    - Store push subscription (endpoint, p256dh_key, auth_key) for user
    - Handle duplicate subscriptions (upsert by user_id and endpoint)
    - Return success confirmation
    - _Requirements: 13.1_
  
  - [x] 7.2 Implement DELETE /api/notifications/unsubscribe endpoint
    - Remove push subscription for user
    - Return success confirmation
    - _Requirements: 11.3_
  
  - [x]* 7.3 Write property tests for notification preferences
    - **Property 34: No notifications when permission denied**
    - **Validates: Requirements 13.7_

- [x] 8. Checkpoint - Backend API complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Frontend project setup and routing
  - [x] 9.1 Initialize React app with TypeScript and Vite
    - Create React app in frontend workspace with Vite
    - Configure TypeScript with strict mode
    - Set up Tailwind CSS with dark mode configuration
    - Install dependencies: react-router-dom, zustand (or Context API)
    - _Requirements: 19.1, 12.1_
  
  - [x] 9.2 Set up React Router with authentication routes
    - Create router with routes: /, /signin, /signup, /onboarding, /profile, /settings, /challenge
    - Implement ProtectedRoute component that checks authentication
    - Redirect unauthenticated users to /signin
    - Redirect authenticated users from /signin to /
    - _Requirements: 1.4, 2.7_

- [x] 10. Frontend authentication service and state
  - [x] 10.1 Create AuthService for API communication
    - Implement signUp, signIn, signOut, verifyToken methods
    - Store JWT token in localStorage
    - Add Authorization header to authenticated requests
    - Handle token expiration and refresh
    - _Requirements: 1.1, 1.2, 1.5, 1.8_
  
  - [x] 10.2 Create authentication state management
    - Set up Zustand store (or Context) for auth state
    - Track: isAuthenticated, user, token, loading, error
    - Implement actions: login, logout, setUser, setError
    - Persist token to localStorage on login
    - _Requirements: 1.7_
  
  - [x] 10.3 Implement SignUp screen component
    - Create form with email and password inputs
    - Add validation for email format and password strength
    - Display error messages for invalid input
    - Call AuthService.signUp on form submission
    - Navigate to onboarding on successful signup
    - _Requirements: 1.1, 1.2, 1.3_
  
  - [x] 10.4 Implement SignIn screen component
    - Create form with email and password inputs
    - Display error messages for authentication failures
    - Call AuthService.signIn on form submission
    - Navigate to home on successful signin
    - Provide link to signup screen
    - _Requirements: 1.4, 1.5, 1.6_

- [x] 11. Frontend onboarding flow
  - [x] 11.1 Implement OnboardingFlow component with three screens
    - Create carousel with three screens: concept, streaks, modes
    - Screen 1: Explain Darely concept with friendly copy
    - Screen 2: Explain streak mechanics and motivation
    - Screen 3: Explain three modes (Chill, Chaos, Wholesome)
    - Add skip button and next/previous navigation
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.6_
  
  - [x] 11.2 Request notification permission after onboarding
    - After completing onboarding, request notification permission
    - If granted, subscribe to push notifications via NotificationService
    - Navigate to home screen after permission flow
    - _Requirements: 2.5, 2.7_

- [x] 12. Frontend dare service and state
  - [x] 12.1 Create DareService for API communication
    - Implement getTodaysDare, spinForNewDare, completeDare, getDareHistory methods
    - Handle loading states and errors
    - Return typed responses matching API contracts
    - _Requirements: 3.1, 4.1, 5.1, 10.5_
  
  - [x] 12.2 Create dare state management
    - Set up Zustand store (or Context) for dare state
    - Track: currentDare, isSpinning, isCompleting, error
    - Implement actions: setDare, spin, complete, clearError
    - _Requirements: 3.6, 4.6_

- [x] 13. Frontend Home screen implementation
  - [x] 13.1 Implement HomeScreen component
    - Display current dare text prominently
    - Display current streak count with StreakDisplay component
    - Display active mode with visual indicator
    - Show spin button and completion button
    - Add navigation to profile, settings, and challenge detail
    - Handle loading states while fetching dare
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8_
  
  - [x] 13.2 Implement spin functionality in HomeScreen
    - Call DareService.spinForNewDare when spin button clicked
    - Display spinning animation/loading state
    - Update currentDare with new dare
    - Handle errors with user-friendly messages
    - _Requirements: 4.1, 4.2, 4.6_
  
  - [x] 13.3 Implement completion functionality in HomeScreen
    - Call DareService.completeDare when completion button clicked
    - Display loading state during completion
    - Show celebration/confirmation on success
    - Update streak count in UI
    - _Requirements: 5.1, 5.7_

- [x] 14. Frontend shared components
  - [x] 14.1 Create Button component with variants
    - Implement primary, secondary, tertiary variants
    - Add loading state with spinner
    - Ensure touch targets are minimum 44x44px
    - Apply mode-aware styling based on active mode
    - _Requirements: 19.3_
  
  - [x] 14.2 Create StreakDisplay component
    - Display streak count prominently
    - Add visual celebration for milestone streaks (7, 30, 100 days)
    - Animate updates when streak increments
    - _Requirements: 5.6, 7.3_
  
  - [x] 14.3 Create ModeSelector component
    - Display three mode options: Chill, Chaos, Wholesome
    - Show visual indication of active mode
    - Call PATCH /api/users/preferences when mode changes
    - Trigger dare reassignment after mode switch
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [x] 14.4 Create LoadingSpinner and ErrorMessage components
    - Implement loading spinner with mode-aware theming
    - Create error message component with retry action support
    - Apply mode-aware personality to error messages
    - _Requirements: 16.1, 16.3, 16.4, 18.1, 18.2_

- [x] 15. Frontend Challenge Detail screen
  - [x] 15.1 Implement ChallengeDetailScreen component
    - Display full dare text and detail_text
    - Show completion button
    - Maintain mode personality in presentation
    - Provide back navigation to Home
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_
  
  - [ ]* 15.2 Write property tests for active state tracking
    - **Property 21: Viewing dare marks active state**
    - **Property 22: Active state persists across sessions**
    - **Property 23: Completion transitions to completed state**
    - **Validates: Requirements 9.1, 9.2, 9.4_

- [-] 16. Frontend Profile screen
  - [ ] 16.1 Implement ProfileScreen component
    - Display current streak, longest streak, total completions
    - Fetch and display dare history with completion dates
    - Implement pagination for history (load more button)
    - Provide back navigation to Home
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7_

- [~] 17. Frontend Settings screen
  - [ ] 17.1 Implement SettingsScreen component
    - Display notification preferences toggle
    - Show account information (email)
    - Provide sign-out button that calls AuthService.signOut
    - Persist preferences via PATCH /api/users/preferences
    - Provide back navigation to Home
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_

- [~] 18. Frontend dark mode and theming
  - [ ] 18.1 Implement theme detection and application
    - Detect system dark mode preference using matchMedia
    - Apply dark mode as default color scheme
    - Apply light mode when system preference is light
    - Ensure consistent theme across all screens
    - Ensure text readability in both modes
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6_
  
  - [ ]* 18.2 Write property tests for theme support
    - **Property 27: System theme preference detection**
    - **Property 28: Consistent theme across screens**
    - **Validates: Requirements 12.2, 12.3, 12.4, 12.5_

- [~] 19. Frontend notification service
  - [ ] 19.1 Create NotificationService for push notifications
    - Implement requestPermission to show browser prompt
    - Implement subscribe to register push subscription with backend
    - Implement unsubscribe to remove subscription
    - Implement getPermissionStatus to check current permission
    - _Requirements: 13.1, 13.7_
  
  - [ ]* 19.2 Write property tests for notifications
    - **Property 29: Daily notifications when permitted**
    - **Property 31: Notifications include dare content**
    - **Property 32: Completion triggers congratulatory notification**
    - **Validates: Requirements 13.1, 13.3, 13.5_

- [~] 20. Frontend social sharing
  - [ ] 20.1 Implement share functionality
    - Add share button on completion screen
    - Generate shareable content with dare text and streak
    - Use Web Share API (navigator.share) for native sharing
    - Format content for social media (hashtags, emojis)
    - Handle platforms without Web Share API (fallback to clipboard)
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7_
  
  - [ ]* 20.2 Write property tests for social sharing
    - **Property 35: Share generates content**
    - **Property 36: Share includes dare text**
    - **Property 37: Share includes streak**
    - **Property 38: Share content formatted for social media**
    - **Property 39: Share without authentication**
    - **Validates: Requirements 14.2, 14.3, 14.4, 14.6, 14.7_

- [ ] 21. Checkpoint - Frontend core functionality complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 22. PWA manifest and service worker setup
  - [ ] 22.1 Create PWA manifest file
    - Define app name, short_name, description
    - Add app icons in multiple sizes (192x192, 512x512)
    - Set display mode to "standalone"
    - Set theme_color and background_color
    - Configure start_url and scope
    - _Requirements: 15.1, 15.2_
  
  - [ ] 22.2 Set up Workbox service worker
    - Install Workbox and configure for Vite
    - Implement precaching for static assets (JS, CSS, images)
    - Implement runtime caching for API requests
    - Configure cache-first strategy for static assets
    - Configure network-first strategy for API calls with cache fallback
    - _Requirements: 15.4, 15.6, 20.7_
  
  - [ ]* 22.3 Write property tests for PWA capabilities
    - **Property 40: Installed PWA functions correctly**
    - **Property 57: Static assets are cached**
    - **Validates: Requirements 15.3, 20.7_

- [ ] 23. Offline support and data synchronization
  - [ ] 23.1 Create StorageService for IndexedDB
    - Implement saveToCache, getFromCache, clearCache methods
    - Store queued operations (completions, preferences) when offline
    - Implement syncWithServer to process queued operations on reconnection
    - _Requirements: 15.5, 15.6_
  
  - [ ] 23.2 Implement offline completion queueing
    - When user completes dare offline, store in IndexedDB with pending flag
    - Display optimistic UI update (show completion, increment streak)
    - On reconnection, sync completion to backend
    - If sync fails, revert UI and show error
    - _Requirements: 15.5, 15.6_
  
  - [ ] 23.3 Implement network status detection
    - Listen for online/offline events
    - Display offline indicator in UI when disconnected
    - Trigger sync when connection restored
    - _Requirements: 15.5, 16.5_
  
  - [ ]* 23.4 Write property tests for offline behavior
    - **Property 41: Online state syncs data**
    - **Property 42: Offline state displays cache**
    - **Validates: Requirements 15.5, 15.6_

- [ ] 24. Error handling and recovery
  - [ ] 24.1 Implement comprehensive error handling
    - Add error boundaries for React components
    - Implement retry logic with exponential backoff
    - Display user-friendly error messages based on error type
    - Apply mode-aware personality to error messages
    - Log errors with context for debugging
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 18.3, 18.4, 18.5, 18.6, 18.7_
  
  - [ ]* 24.2 Write property tests for error handling
    - **Property 43: Network error shows user-friendly message**
    - **Property 44: Auth failure shows specific error**
    - **Property 45: Data load failure shows error state**
    - **Property 46: Failed operations provide retry**
    - **Property 47: Backend unavailable shows offline message**
    - **Property 48: Errors are logged**
    - **Validates: Requirements 16.1, 16.2, 16.3, 16.4, 16.5, 16.6_

- [ ] 25. Backend notification scheduling and delivery
  - [ ] 25.1 Implement daily notification scheduler
    - Create scheduled job (using node-cron or similar) to run at configured time
    - For each user with notifications_enabled = true, check dare completion
    - Send reminder notification if dare not completed
    - Send congratulatory notification if dare completed
    - Apply mode-aware personality to notification copy
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6_
  
  - [ ] 25.2 Implement push notification sending
    - Use web-push library to send notifications to subscribed endpoints
    - Handle notification failures (expired subscriptions, invalid endpoints)
    - Remove invalid subscriptions from database
    - _Requirements: 13.1_
  
  - [ ]* 25.3 Write property tests for notification timing
    - **Property 30: Consistent notification timing**
    - **Property 33: Incomplete dare triggers reminder**
    - **Validates: Requirements 13.2, 13.6_

- [ ] 26. Responsive design and mobile optimization
  - [ ] 26.1 Implement responsive layouts for all screens
    - Ensure all screens work from 320px to 1920px width
    - Use Tailwind responsive utilities (sm, md, lg, xl)
    - Test on mobile (375px), tablet (768px), desktop (1920px)
    - Optimize touch targets to minimum 44x44px
    - Ensure typography scales appropriately
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5_
  
  - [ ]* 26.2 Write property tests for responsive design
    - **Property 52: Responsive display across screen widths**
    - **Property 53: Touch targets meet minimum size**
    - **Property 54: Typography scales responsively**
    - **Validates: Requirements 19.2, 19.3, 19.4_

- [ ] 27. Performance optimization
  - [ ] 27.1 Optimize frontend performance
    - Implement code splitting for routes
    - Lazy load components not needed for initial render
    - Optimize images and assets
    - Minimize bundle size
    - Ensure Home screen loads in < 2 seconds on 3G
    - _Requirements: 20.1, 20.2, 20.5, 20.6_
  
  - [ ]* 27.2 Write property tests for loading states
    - **Property 55: Loading indicators during async operations**
    - **Property 56: Loading indicators removed on completion**
    - **Validates: Requirements 20.1, 20.3, 20.4_

- [ ] 28. Data persistence and synchronization testing
  - [ ]* 28.1 Write property tests for data persistence
    - **Property 49: Data persistence round-trip**
    - **Property 50: Failed sync triggers retry**
    - **Property 51: Data consistency after sync**
    - **Validates: Requirements 17.1, 17.2, 17.3, 17.4, 17.6, 17.7_

- [ ] 29. Integration and end-to-end wiring
  - [ ] 29.1 Wire all components together
    - Connect all screens with proper navigation
    - Ensure state flows correctly between components
    - Verify authentication guards work on all protected routes
    - Test complete user flows: signup → onboarding → dare → completion → streak
    - _Requirements: All_
  
  - [ ]* 29.2 Write integration tests for user flows
    - Test: Sign up → Onboarding → First dare → Completion → Streak increment
    - Test: Sign in → Spin → Mode switch → New dare
    - Test: Complete dare → Share → Social media
    - Test: Miss day → Streak reset → New dare → Rebuild streak
    - Test: Offline completion → Reconnect → Sync → Verify backend
    - _Requirements: All_

- [ ] 30. Final checkpoint and deployment preparation
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional property-based tests and can be skipped for faster MVP
- Each task references specific requirements for traceability
- TypeScript is used throughout for type safety
- The implementation follows a bottom-up approach: backend first, then frontend, then PWA
- Checkpoints ensure incremental validation at key milestones
- Property tests validate universal correctness properties from the design document
- Unit tests (not listed here) should be written alongside implementation for specific examples
