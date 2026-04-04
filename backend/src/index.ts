import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { errorHandler } from './middleware/errorHandler.js'
import { logger } from './middleware/logger.js'
import { pool } from './db/index.js'
import { notificationService } from './services/notificationService.js'

// Load environment variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
)
app.use(express.json())
app.use(logger)

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Ping endpoint for connectivity testing
app.head('/api/ping', (_req, res) => {
  res.status(200).end()
})

app.get('/api/ping', (_req, res) => {
  res.json({ pong: true, timestamp: new Date().toISOString() })
})

// API routes
import authRoutes from './routes/authRoutes.js'
import dareRoutes from './routes/dareRoutes.js'
import userRoutes from './routes/userRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'

app.use('/api/auth', authRoutes)
app.use('/api/dares', dareRoutes)
app.use('/api/users', userRoutes)
app.use('/api/notifications', notificationRoutes)

// Error handling middleware (must be last)
app.use(errorHandler)

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
  
  // Initialize and start notification service
  notificationService.init()
  notificationService.startScheduler()
})

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing server...')
  // SQLite doesn't need explicit connection closing like PostgreSQL
  process.exit(0)
})

process.on('SIGINT', async () => {
  console.log('SIGINT received, closing server...')
  // SQLite doesn't need explicit connection closing like PostgreSQL
  process.exit(0)
})
