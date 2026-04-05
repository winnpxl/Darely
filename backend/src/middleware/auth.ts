import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { query } from '../db/index.js'
import { AuthenticationError } from './errorHandler.js'

const _JWT_SECRET = process.env.JWT_SECRET
if (!_JWT_SECRET) throw new Error('JWT_SECRET environment variable is required')
const JWT_SECRET: string = _JWT_SECRET

// Extend Request type to include userId
export interface AuthenticatedRequest extends Request {
  userId?: string
  user?: any
}

// Authentication middleware
export async function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('No token provided')
    }

    const token = authHeader.replace('Bearer ', '')

    // Verify JWT signature and expiration
    let decoded: { userId: string }
    try {
      decoded = jwt.verify(token, JWT_SECRET) as { userId: string }
    } catch (error) {
      throw new AuthenticationError('Invalid or expired token')
    }

    // Check if session exists and is not expired
    const sessionResult = await query(
      `SELECT user_id, expires_at FROM user_sessions 
       WHERE token = $1 AND expires_at > datetime('now')`,
      [token]
    )

    if (sessionResult.rows.length === 0) {
      throw new AuthenticationError('Session expired or invalid')
    }

    // Fetch user if not already attached
    const userResult = await query(
      `SELECT id, email, current_streak, longest_streak, total_completions, 
              current_mode, notifications_enabled, onboarding_completed, 
              created_at, updated_at, last_active_date
       FROM users WHERE id = $1`,
      [decoded.userId]
    )

    if (userResult.rows.length === 0) {
      throw new AuthenticationError('User not found')
    }

    // Update last accessed time
    await query(
      `UPDATE user_sessions SET last_accessed_at = datetime('now') WHERE token = $1`,
      [token]
    )

    // Attach user to request
    req.userId = decoded.userId
    req.user = userResult.rows[0]

    next()
  } catch (err) {
    next(err)
  }
}
