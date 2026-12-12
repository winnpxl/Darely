import { transaction, isPostgres } from '../db/index.js'
import { userDay, previousDay } from './dayService.js'
import { NotFoundError, ValidationError } from '../middleware/errorHandler.js'
import type { DareLog } from '../types/index.js'
export async function completeDare(
  userId: string,
  dareId: string
): Promise<{
  success: boolean
  streak: number
  longestStreak: number
  dareLog: DareLog
}> {
  const today = await userDay(userId)
  return transaction(async (execute) => {
    const log = (
      await execute(
        'SELECT * FROM dare_logs WHERE user_id=$1 AND assigned_date=$2' +
          (isPostgres ? ' FOR UPDATE' : ''),
        [userId, today]
      )
    ).rows[0] as any
    if (!log) throw new NotFoundError('No dare assigned for today')
    if (log.dare_id !== dareId)
      throw new ValidationError('Dare ID does not match today’s assigned dare')
    const user = (
      await execute(
        'SELECT * FROM users WHERE id=$1' + (isPostgres ? ' FOR UPDATE' : ''),
        [userId]
      )
    ).rows[0] as any
    let streak = user.current_streak
    let longest = user.longest_streak
    if (!log.was_completed) {
      streak =
        user.last_active_date === today
          ? user.current_streak
          : user.last_active_date === previousDay(today)
            ? user.current_streak + 1
            : 1
      longest = Math.max(streak, user.longest_streak)
      await execute(
        'UPDATE dare_logs SET was_completed=true, completed_at=NOW() WHERE id=$1',
        [log.id]
      )
      await execute(
        'UPDATE users SET current_streak=$1,longest_streak=$2,last_active_date=$3,total_completions=total_completions+1,updated_at=NOW() WHERE id=$4',
        [streak, longest, today, userId]
      )
    }
    const updated = (
      await execute('SELECT * FROM dare_logs WHERE id=$1', [log.id])
    ).rows[0] as any
    return {
      success: true,
      streak,
      longestStreak: longest,
      dareLog: {
        id: updated.id,
        userId,
        dareId,
        assignedDate: new Date(today),
        completedAt: updated.completed_at,
        wasCompleted: Boolean(updated.was_completed),
        modeAtCompletion: updated.mode_at_completion,
        createdAt: updated.created_at,
      },
    }
  })
}
