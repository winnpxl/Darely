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

- **Backend**: `npm run dev:backend`
- **Frontend**: `npm run dev:frontend`
- **Lint**: `npm run lint`
- **Format**: `npm run format`
- **Test**: `npm run test`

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
