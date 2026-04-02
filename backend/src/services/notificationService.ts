import { query } from '../db/index.js'
import { NotFoundError } from '../middleware/errorHandler.js'

export interface PushSubscription {
  endpoint: string
  keys: {
    p256dh: string
    auth: string
  }
}

// Subscribe user to push notifications
export async function subscribeToPush(
  userId: string,
  subscription: PushSubscription
): Promise<{ success: boolean }> {
  // Verify user exists
  const userResult = await query('SELECT id FROM users WHERE id = $1', [
    userId,
  ])

  if (userResult.rows.length === 0) {
    throw new NotFoundError('User not found')
  }

  // Insert or update subscription (upsert)
  await query(
    `INSERT INTO push_subscriptions (user_id, endpoint, p256dh_key, auth_key)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, endpoint) 
     DO UPDATE SET p256dh_key = $3, auth_key = $4`,
    [userId, subscription.endpoint, subscription.keys.p256dh, subscription.keys.auth]
  )

  return { success: true }
}

// Unsubscribe user from push notifications
export async function unsubscribeFromPush(
  userId: string
): Promise<{ success: boolean }> {
  // Delete all subscriptions for user
  await query('DELETE FROM push_subscriptions WHERE user_id = $1', [userId])

  return { success: true }
}

// Get user's push subscriptions
export async function getUserSubscriptions(
  userId: string
): Promise<PushSubscription[]> {
  const result = await query(
    'SELECT endpoint, p256dh_key, auth_key FROM push_subscriptions WHERE user_id = $1',
    [userId]
  )

  return result.rows.map((row) => ({
    endpoint: row.endpoint,
    keys: {
      p256dh: row.p256dh_key,
      auth: row.auth_key,
    },
  }))
}
