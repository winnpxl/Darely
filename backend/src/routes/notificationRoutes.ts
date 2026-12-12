import { Router, Response, NextFunction } from 'express'
import { notificationService } from '../services/notificationService.js'
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js'
import { query } from '../db/index.js'
import { randomUUID } from 'node:crypto'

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

      // Store subscription in database
      await query(
        `INSERT INTO push_subscriptions (id, user_id, endpoint, p256dh_key, auth_key)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT(user_id, endpoint) DO UPDATE SET p256dh_key=excluded.p256dh_key, auth_key=excluded.auth_key`,
        [
          randomUUID(),
          req.userId,
          subscription.endpoint,
          subscription.keys.p256dh,
          subscription.keys.auth,
        ]
      )

      res.json({ success: true, message: 'Subscription saved' })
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

      // Remove all subscriptions for user
      await query('DELETE FROM push_subscriptions WHERE user_id = $1', [
        req.userId,
      ])

      res.json({ success: true, message: 'Unsubscribed from notifications' })
    } catch (error) {
      next(error)
    }
  }
)

// POST /api/notifications/test (for development/testing)
router.post(
  '/test',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      await notificationService.sendTestNotification(req.userId)
      res.json({ success: true, message: 'Test notification sent' })
    } catch (error) {
      next(error)
    }
  }
)

export default router
