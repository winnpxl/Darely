import { Router, Response, NextFunction } from 'express'
import * as dareService from '../services/dareService.js'
import * as completionService from '../services/completionService.js'
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js'

const router = Router()

// All dare routes require authentication
router.use(authenticate)

// GET /api/dares/today
router.get(
  '/today',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const result = await dareService.getTodaysDare(req.userId)
      res.json(result)
    } catch (error) {
      next(error)
    }
  }
)

// POST /api/dares/spin
router.post(
  '/spin',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { mode } = req.body
      const dare = await dareService.spinForNewDare(req.userId, mode)
      res.json({ dare })
    } catch (error) {
      next(error)
    }
  }
)

export default router

// POST /api/dares/complete
router.post(
  '/complete',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { dareId } = req.body

      if (!dareId) {
        return res.status(400).json({ error: 'Dare ID is required' })
      }

      const result = await completionService.completeDare(req.userId, dareId)
      res.json(result)
    } catch (error) {
      next(error)
    }
  }
)
