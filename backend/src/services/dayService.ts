import { query } from '../db/index.js'
import { NotFoundError } from '../middleware/errorHandler.js'
export async function userDay(
  userId: string,
  now = new Date()
): Promise<string> {
  const user = (await query('SELECT timezone FROM users WHERE id=$1', [userId]))
    .rows[0] as { timezone: string } | undefined
  if (!user) throw new NotFoundError('User not found')
  let zone = user.timezone || 'UTC'
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone })
  } catch {
    zone = 'UTC'
  }
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const part = (type: string) => parts.find((p) => p.type === type)!.value
  return `${part('year')}-${part('month')}-${part('day')}`
}
export function previousDay(day: string): string {
  const date = new Date(`${day}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}
