# Darely

A mobile-first Progressive Web Application (PWA) that delivers daily micro-challenges to users through a personality-driven experience.

## Project Structure

```
darely/
├── backend/          # Node.js/Express backend
│   ├── src/
│   │   ├── db/      # Database schema and connection
│   │   ├── middleware/  # Express middleware
│   │   └── index.ts     # Server entry point
│   └── package.json
├── frontend/         # React frontend
│   └── package.json
└── package.json      # Root workspace config
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up the database:
   ```bash
   # Create PostgreSQL database
   createdb darely
   
   # Run schema
   psql darely < backend/src/db/schema.sql
   
   # Seed with sample dares
   psql darely < backend/src/db/seed.sql
   ```

4. Configure environment variables:
   ```bash
   cp backend/.env.example backend/.env
   # Edit backend/.env with your configuration
   ```

5. Start development servers:
   ```bash
   npm run dev
   ```

   This runs both backend (port 3000) and frontend (port 5173) concurrently.

## Development

- **Backend**: `npm run dev:backend` (runs on port 5000)
- **Frontend**: `npm run dev:frontend` (runs on port 3000)
- **Lint**: `npm run lint`
- **Format**: `npm run format`
- **Test Backend**: `cd backend && npm test`
- **Test Frontend**: `cd frontend && npm test`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/signin` - Sign in
- `POST /api/auth/signout` - Sign out
- `GET /api/auth/verify` - Verify token

### Dares
- `GET /api/dares/today` - Get today's dare
- `POST /api/dares/spin` - Spin for new dare
- `POST /api/dares/complete` - Complete dare

### User
- `GET /api/users/profile` - Get user profile
- `GET /api/users/history` - Get dare history
- `PATCH /api/users/preferences` - Update preferences

### Notifications
- `POST /api/notifications/subscribe` - Subscribe to push notifications
- `DELETE /api/notifications/unsubscribe` - Unsubscribe

## Development Status

### Completed (Tasks 1-12)
- ✅ Backend API complete with all endpoints
- ✅ Comprehensive property-based tests
- ✅ Frontend project setup with Vite and React
- ✅ React Router with authentication routes
- ✅ Authentication service and state management
- ✅ SignUp and SignIn screens
- ✅ Onboarding flow with 3 screens
- ✅ Dare service and state management
- ✅ Home screen with dare display, spin, and complete functionality

### Upcoming (Tasks 13-30)
- Shared components (Button, StreakDisplay, ModeSelector, LoadingSpinner, ErrorMessage)
- Challenge Detail screen
- Profile and Settings screens
- Dark mode and theming
- PWA capabilities and offline support

## Tech Stack

**Frontend:**
- React 18+ with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Zustand for state management
- React Router for navigation

**Backend:**
- Node.js with Express
- TypeScript
- PostgreSQL database
- JWT authentication
- Web Push API for notifications

## Architecture

The app follows a client-server architecture:
- React PWA frontend with offline capabilities
- RESTful API backend
- PostgreSQL for data persistence
- Push notification service for daily reminders

## License

Private - All rights reserved
