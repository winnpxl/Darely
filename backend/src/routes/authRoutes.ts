import { Router, Request, Response, NextFunction } from 'express'
import rateLimit from 'express-rate-limit'
import * as authService from '../services/authService.js'
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js'

const router = Router()

// Rate limiter: max 10 auth attempts per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  skipSuccessfulRequests: false,
  message: { error: 'Too many attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
})

// POST /api/auth/signup
router.post(
  '/signup',
  authLimiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, timezone } = (req.body || {})

      if (!email || !password) {
        return res
          .status(400)
          .json({ error: 'Email and password are required' })
      }

      const result = await authService.signUp(email, password, timezone)
      return res.status(201).json({ token: result.token, user: result.user })
    } catch (error) {
      return next(error)
    }
  }
)

// POST /api/auth/signin
router.post(
  '/signin',
  authLimiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, timezone } = (req.body || {})

      if (!email || !password) {
        return res
          .status(400)
          .json({ error: 'Email and password are required' })
      }

      const result = await authService.signIn(email, password, timezone)
      return res.json({ token: result.token, user: result.user })
    } catch (error) {
      return next(error)
    }
  }
)

// POST /api/auth/signout
router.post(
  '/signout',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '')

      if (!token) {
        return res.status(401).json({ error: 'No token provided' })
      }

      await authService.signOut(token)
      return res.json({ success: true })
    } catch (error) {
      return next(error)
    }
  }
)

// GET /api/auth/verify
router.get(
  '/verify',
  authenticate,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '')
      return res.json({ valid: true, user: req.user, token })
    } catch (error) {
      return next(error)
    }
  }
)

export default router
