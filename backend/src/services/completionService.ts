import { query } from '../db/index.js'
import { updateStreak } from './streakService.js'
import { notificationService } from './notificationService.js'
import { DareLog } from '../types/index.js'
import { NotFoundError, ValidationError } from '../middleware/errorHandler.js'

// Get current date in YYYY-MM-DD format
function getCurrentDate(): string {
  return new Date().toISOString().split('T')[0]
}

// Complete dare for user
export async function completeDare(
  userId: string,
  dareId: string
): Promise<{ success: boolean; streak: number; longestStreak: number; dareLog: DareLog }> {
  const today = getCurrentDate()

  // Check if dare log exists for today
  const logResult = await query(
    `SELECT id, user_id, dare_id, assigned_date, completed_at, was_completed, mode_at_completion, created_at
     FROM dare_logs
     WHERE user_id = $1 AND assigned_date = $2`,
    [userId, today]
  )

  if (logResult.rows.length === 0) {
    throw new NotFoundError('No dare assigned for today')
  }

  const log = logResult.rows[0] as any

  // Check if dare ID matches
  if (log.dare_id !== dareId) {
    throw new ValidationError('Dare ID does not match today\'s assigned dare')
  }

  // Check if already completed
  if (log.was_completed) {
    throw new ValidationError('Dare already completed today')
  }

  // Update dare log: mark as completed
  await query(
    `UPDATE dare_logs
     SET was_completed = 1, completed_at = NOW()
     WHERE id = $1`,
    [log.id]
  )

  // Update user streak
  const newStreak = await updateStreak(userId)

  // Get updated user data to retrieve longest streak
  const userResult = await query(
    'SELECT longest_streak FROM users WHERE id = $1',
    [userId]
  )
  const longestStreak = (userResult.rows[0] as any).longest_streak

  // Get updated dare log
  const updatedLogResult = await query(
    `SELECT id, user_id, dare_id, assigned_date, completed_at, was_completed, mode_at_completion, created_at
     FROM dare_logs
     WHERE id = $1`,
    [log.id]
  )

  const updatedLog = updatedLogResult.rows[0] as any

  // Get user mode for notification
  const userModeResult = await query(
    'SELECT current_mode FROM users WHERE id = $1',
    [userId]
  )
  const userMode = (userModeResult.rows[0] as any).current_mode

  // Send completion notification (async, don't wait)
  notificationService.sendCompletionNotification(userId, newStreak, userMode).catch(error => {
    console.error('Failed to send completion notification:', error)
  })

  return {
    success: true,
    streak: newStreak,
    longestStreak,
    dareLog: {
      id: updatedLog.id,
      userId: updatedLog.user_id,
      dareId: updatedLog.dare_id,
      assignedDate: updatedLog.assigned_date,
      completedAt: updatedLog.completed_at,
      wasCompleted: updatedLog.was_completed,
      modeAtCompletion: updatedLog.mode_at_completion,
      createdAt: updatedLog.created_at,
    },
  }
}
