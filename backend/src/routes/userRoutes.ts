import { Router, Response, NextFunction } from 'express'
import * as userService from '../services/userService.js'
import * as dareService from '../services/dareService.js'
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js'

const router = Router()

// All user routes require authentication
router.use(authenticate)

// GET /api/users/profile
router.get(
  '/profile',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const result = await userService.getUserProfile(req.userId)
      res.json(result)
    } catch (error) {
      next(error)
    }
  }
)

// GET /api/users/history
router.get(
  '/history',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const limit = parseInt(req.query.limit as string) || 20
      const offset = parseInt(req.query.offset as string) || 0

      const result = await userService.getUserHistory(req.userId, limit, offset)
      res.json(result)
    } catch (error) {
      next(error)
    }
  }
)

// PATCH /api/users/preferences
router.patch(
  '/preferences',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { mode, notificationsEnabled, timezone, displayName, onboardingCompleted } = req.body

      // Update preferences
      const user = await userService.updateUserPreferences(req.userId, {
        displayName,
        onboardingCompleted,
        mode,
        notificationsEnabled,
        timezone,
      })

      // If mode changed, assign new dare for today
      let newDare = null
      if (mode) {
        try {
          newDare = await dareService.spinForNewDare(req.userId, mode)
        } catch (error) {
          // If no dare exists for today yet, that's okay
          // It will be assigned when user requests it
        }
      }

      res.json({ user, dare: newDare })
    } catch (error) {
      next(error)
    }
  }
)

export default router
