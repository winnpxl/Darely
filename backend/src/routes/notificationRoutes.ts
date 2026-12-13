import { Router, Response, NextFunction } from 'express'
import { notificationService } from '../services/notificationService.js'
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js'
import { query } from '../db/index.js'
import rateLimit from 'express-rate-limit'
import { validatePushEndpoint } from '../services/pushValidation.js'
import { randomUUID } from 'node:crypto'

const router = Router()

// Hosted schedulers authenticate separately from browser sessions.
router.get('/cron', async (req, res, next) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    if (!await notificationService.runScheduledNotifications()) {
      return res.status(503).json({ error: 'Reminders are not configured' });
    }
    return res.json({ success: true });
  } catch (error) { return next(error); }
});

// All remaining notification routes require authentication
router.use(authenticate)
router.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, keyGenerator: (req: AuthenticatedRequest) => req.userId!, standardHeaders: true, legacyHeaders: false }))

// Public key only; private signing material never leaves the backend.
router.get('/config', (_req, res) => {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  res.json({ enabled: Boolean(publicKey && process.env.VAPID_PRIVATE_KEY), publicKey: publicKey || null });
})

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

      validatePushEndpoint(subscription.endpoint)
      for (const [key, bytes] of [['p256dh', 65], ['auth', 16]] as const) {
        const value = subscription.keys[key]
        if (typeof value !== 'string' || !/^[A-Za-z0-9_-]+={0,2}$/.test(value) || Buffer.from(value, 'base64url').length !== bytes) {
          return res.status(400).json({ error: 'Invalid subscription keys' })
        }
      }
      // Store subscription in database
      await query(
        `INSERT INTO push_subscriptions (id, user_id, endpoint, p256dh_key, auth_key)
        SELECT $1, $2, $3, $4, $5
        WHERE (SELECT COUNT(*) FROM push_subscriptions WHERE user_id=$2) < 10
           OR EXISTS (SELECT 1 FROM push_subscriptions WHERE user_id=$2 AND endpoint=$3)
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

      if (process.env.NODE_ENV === 'production' || process.env.VERCEL) return res.status(404).json({ error: 'Not found' })
      await notificationService.sendTestNotification(req.userId)
      res.json({ success: true, message: 'Test notification sent' })
    } catch (error) {
      next(error)
    }
  }
)

export default router
