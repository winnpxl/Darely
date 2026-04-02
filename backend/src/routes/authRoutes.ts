import { Router, Request, Response, NextFunction } from 'express'
import * as authService from '../services/authService.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

// POST /api/auth/signup
router.post(
  '/signup',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body

      if (!email || !password) {
        return res
          .status(400)
          .json({ error: 'Email and password are required' })
      }

      const result = await authService.signUp(email, password)
      res.status(201).json(result)
    } catch (error) {
      next(error)
    }
  }
)

// POST /api/auth/signin
router.post(
  '/signin',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body

      if (!email || !password) {
        return res
          .status(400)
          .json({ error: 'Email and password are required' })
      }

      const result = await authService.signIn(email, password)
      res.json(result)
    } catch (error) {
      next(error)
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
      res.json({ success: true })
    } catch (error) {
      next(error)
    }
  }
)

// GET /api/auth/verify
router.get(
  '/verify',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '')

      if (!token) {
        return res.status(401).json({ error: 'No token provided' })
      }

      const user = await authService.verifyToken(token)

      if (!user) {
        return res.status(401).json({ valid: false })
      }

      res.json({ valid: true, user })
    } catch (error) {
      next(error)
    }
  }
)

export default router
