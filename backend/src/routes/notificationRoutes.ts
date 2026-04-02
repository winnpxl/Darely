import { Router, Response, NextFunction } from 'express'
import * as notificationService from '../services/notificationService.js'
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js'

const router = Router()

// All notification routes require authentication
router.use(authenticate)

// POST /api/notifications/subscribe
router.post(
  '/subscribe',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { subscription } = req.body

      if (!subscription || !subscription.endpoint || !subscription.keys) {
        return res.status(400).json({ error: 'Invalid subscription data' })
      }

      const result = await notificationService.subscribeToPush(
        req.userId,
        subscription
      )
      res.json(result)
    } catch (error) {
      next(error)
    }
  }
)

// DELETE /api/notifications/unsubscribe
router.delete(
  '/unsubscribe',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const result = await notificationService.unsubscribeFromPush(req.userId)
      res.json(result)
    } catch (error) {
      next(error)
    }
  }
)

export default router
