import { query } from '../db/index.js'

// Get current date in YYYY-MM-DD format
function getCurrentDate(): string {
  return new Date().toISOString().split('T')[0]
}

// Get yesterday's date in YYYY-MM-DD format
function getYesterdayDate(): string {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return yesterday.toISOString().split('T')[0]
}

// Calculate streak based on last active date
export async function calculateStreak(
  userId: string,
  lastActiveDate: string | null
): Promise<number> {
  const today = getCurrentDate()
  const yesterday = getYesterdayDate()

  // If no last active date, this is first completion
  if (!lastActiveDate) {
    return 1
  }

  // If last active was yesterday, increment streak
  if (lastActiveDate === yesterday) {
    const userResult = await query(
      'SELECT current_streak FROM users WHERE id = $1',
      [userId]
    )
    return (userResult.rows[0] as any).current_streak + 1
  }

  // If last active was today, no change (already completed today)
  if (lastActiveDate === today) {
    const userResult = await query(
      'SELECT current_streak FROM users WHERE id = $1',
      [userId]
    )
    return (userResult.rows[0] as any).current_streak
  }

  // If last active was before yesterday, reset to 1
  return 1
}

// Update user streak after completion
export async function updateStreak(userId: string): Promise<number> {
  const today = getCurrentDate()

  // Get user's current data
  const userResult = await query(
    'SELECT current_streak, longest_streak, last_active_date FROM users WHERE id = $1',
    [userId]
  )

  if (userResult.rows.length === 0) {
    throw new Error('User not found')
  }

  const user = userResult.rows[0] as any
  const lastActiveDate = user.last_active_date

  // Calculate new streak
  const newStreak = await calculateStreak(userId, lastActiveDate)

  // Update longest streak if current exceeds it
  const newLongestStreak = Math.max(newStreak, user.longest_streak)

  // Update user record
  await query(
    `UPDATE users 
     SET current_streak = $1, 
         longest_streak = $2, 
         last_active_date = $3,
         total_completions = total_completions + 1
     WHERE id = $4`,
    [newStreak, newLongestStreak, today, userId]
  )

  return newStreak
}
