import { query } from '../db/index.js'
import { User, Mode, UserStats } from '../types/index.js'
import { NotFoundError, ValidationError } from '../middleware/errorHandler.js'

// Get user profile with stats
export async function getUserProfile(userId: string): Promise<{
  user: Omit<User, 'passwordHash'>
  stats: UserStats
}> {
  // Get user data
  const userResult = await query(
    `SELECT id, email, display_name, current_streak, longest_streak, total_completions,
            current_mode, notifications_enabled, onboarding_completed,
            timezone, created_at, updated_at, last_active_date
     FROM users WHERE id = $1`,
    [userId]
  )

  if (userResult.rows.length === 0) {
    throw new NotFoundError('User not found')
  }

  const row = userResult.rows[0] as any

  const user: Omit<User, 'passwordHash'> = {
    id: row.id,
    email: row.email,
    displayName: row.display_name || 'Preference',
    currentStreak: row.current_streak,
    longestStreak: row.longest_streak,
    totalCompletions: row.total_completions,
    currentMode: row.current_mode,
    notificationsEnabled: row.notifications_enabled,
    onboardingCompleted: row.onboarding_completed,
    timezone: row.timezone,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastActiveDate: row.last_active_date,
  }

  // Calculate completion rate
  const accountAgeDays = Math.max(
    1,
    Math.floor(
      (Date.now() - new Date(row.created_at).getTime()) / (1000 * 60 * 60 * 24)
    )
  )
  const completionRate = Math.round(
    (row.total_completions / accountAgeDays) * 100
  )

  const stats: UserStats = {
    currentStreak: row.current_streak,
    longestStreak: row.longest_streak,
    totalCompletions: row.total_completions,
    completionRate,
  }

  return { user, stats }
}

// Get user dare history
export async function getUserHistory(
  userId: string,
  limit: number = 20,
  offset: number = 0
): Promise<{ history: any[]; total: number }> {
  // Get total count
  const countResult = await query(
    'SELECT COUNT(*) AS count FROM dare_logs WHERE user_id = $1 AND was_completed = true',
    [userId]
  )
  const total = parseInt((countResult.rows[0] as any).count)

  // Get history with pagination
  const historyResult = await query(
    `SELECT dl.id, dl.dare_id, dl.assigned_date, dl.completed_at, 
            dl.mode_at_completion, d.text, d.category
     FROM dare_logs dl
     JOIN dares d ON dl.dare_id = d.id
     WHERE dl.user_id = $1 AND dl.was_completed = true
     ORDER BY dl.completed_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  )

  const history = historyResult.rows.map((row: any) => ({
    id: row.id,
    dareId: row.dare_id,
    dareText: row.text,
    category: row.category,
    assignedDate: row.assigned_date,
    completedAt: row.completed_at,
    mode: row.mode_at_completion,
  }))

  return { history, total }
}

// Update user preferences
export async function updateUserPreferences(
  userId: string,
  updates: {
    displayName?: string
    onboardingCompleted?: boolean
    mode?: Mode
    notificationsEnabled?: boolean
    timezone?: string
  }
): Promise<Omit<User, 'passwordHash'>> {
  // Validate mode if provided
  if (updates.mode && !['chill', 'chaos', 'wholesome'].includes(updates.mode)) {
    throw new ValidationError('Invalid mode. Must be chill, chaos, or wholesome')
  }

  // Build update query dynamically
  const updateFields: string[] = []
  const values: any[] = []
  let paramIndex = 1

  if (updates.displayName !== undefined) {
    if (typeof updates.displayName !== 'string' || !updates.displayName.trim() || [...updates.displayName.trim()].length > 50 || [...updates.displayName].some(c => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127)) {
      throw new ValidationError('Choose a name between 1 and 50 characters')
    }
    updateFields.push(`display_name = $${paramIndex++}`)
    values.push(updates.displayName.trim())
  }
  if (updates.onboardingCompleted !== undefined) {
    if (typeof updates.onboardingCompleted !== 'boolean') throw new ValidationError('Invalid onboarding status')
    updateFields.push(`onboarding_completed = $${paramIndex++}`)
    values.push(updates.onboardingCompleted)
  }

  if (updates.mode !== undefined) {
    updateFields.push(`current_mode = $${paramIndex}`)
    values.push(updates.mode)
    paramIndex++
  }

  if (updates.notificationsEnabled !== undefined) {
    updateFields.push(`notifications_enabled = $${paramIndex}`)
    values.push(updates.notificationsEnabled)
    paramIndex++
  }

  if (updates.timezone !== undefined) {
    updateFields.push(`timezone = $${paramIndex}`)
    values.push(updates.timezone)
    paramIndex++
  }

  if (updateFields.length === 0) {
    throw new ValidationError('No valid updates provided')
  }

  // Add userId to values
  values.push(userId)

  // Execute update
  const result = await query(
    `UPDATE users 
     SET ${updateFields.join(', ')}
     WHERE id = $${paramIndex}
     RETURNING id, email, display_name, current_streak, longest_streak, total_completions,
               current_mode, notifications_enabled, onboarding_completed,
               timezone, created_at, updated_at, last_active_date`,
    values
  )

  if (result.rows.length === 0) {
    throw new NotFoundError('User not found')
  }

  const row = result.rows[0] as any

  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name || 'Preference',
    currentStreak: row.current_streak,
    longestStreak: row.longest_streak,
    totalCompletions: row.total_completions,
    currentMode: row.current_mode,
    notificationsEnabled: row.notifications_enabled,
    onboardingCompleted: row.onboarding_completed,
    timezone: row.timezone,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastActiveDate: row.last_active_date,
  }
}
