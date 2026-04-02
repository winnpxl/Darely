import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { query } from '../db/index.js'
import { AuthenticationError } from './errorHandler.js'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// Extend Request type to include userId
export interface AuthenticatedRequest extends Request {
  userId?: string
}

// Authentication middleware
export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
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
       WHERE token = $1 AND expires_at > NOW()`,
      [token]
    )

    if (sessionResult.rows.length === 0) {
      throw new AuthenticationError('Session expired or invalid')
    }

    // Update last accessed time
    await query(
      `UPDATE user_sessions SET last_accessed_at = NOW() WHERE token = $1`,
      [token]
    )

    // Attach userId to request
    req.userId = decoded.userId

    next()
  } catch (error) {
    next(error)
  }
}
