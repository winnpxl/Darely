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
       WHERE token = $1 AND expires_at > NOW()`,
      [token]
    )

    if (sessionResult.rows.length === 0) {
      throw new AuthenticationError('Session expired or invalid')
    }

    const { verifyToken } = await import('../services/authService.js')
    const user = await verifyToken(token)
    if (!user || user.id !== decoded.userId)
      throw new AuthenticationError('User not found')
    req.userId = user.id
    req.user = user

    next()
  } catch (err) {
    next(err)
  }
}
