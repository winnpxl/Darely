import { describe, test, expect, afterEach } from 'vitest'
import * as fc from 'fast-check'
import * as authService from '../services/authService.js'
import * as notificationService from '../services/notificationService.js'
import { query } from '../db/index.js'

// Helper to clean up test data
async function cleanupTestUsers(emails: string[]) {
  if (emails.length === 0) return
  const placeholders = emails.map((_, i) => `$${i + 1}`).join(',')
  await query(`DELETE FROM users WHERE email IN (${placeholders})`, emails)
}

// Generate mock push subscription
const pushSubscriptionGen = fc.record({
  endpoint: fc.webUrl(),
  keys: fc.record({
    p256dh: fc.string({ minLength: 20, maxLength: 100 }),
    auth: fc.string({ minLength: 20, maxLength: 100 }),
  }),
})

describe('Notification Subscription Property Tests', () => {
  const testEmails: string[] = []

  afterEach(async () => {
    await cleanupTestUsers(testEmails)
    testEmails.length = 0
  })

  // Feature: darely-app, Property 34: No Notifications When Permission Denied
  test('Property 34: App functions without notifications when permission denied', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Create user without subscribing to notifications
          const authResult = await authService.signUp(email, password)

          // User should be created successfully
          expect(authResult.userId).toBeDefined()
          expect(authResult.user.notificationsEnabled).toBe(false)

          // Verify no subscriptions exist
          const subscriptions = await notificationService.getUserSubscriptions(
            authResult.userId
          )
          expect(subscriptions.length).toBe(0)

          // App should function normally (user can still use all features)
          // This is validated by the fact that signup succeeded
        }
      ),
      { numRuns: 10 }
    )
  })

  // Test: Subscribe to push notifications
  test('Subscribe stores push subscription', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        pushSubscriptionGen,
        async (email, password, subscription) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)

          // Subscribe to push
          const result = await notificationService.subscribeToPush(
            authResult.userId,
            subscription
          )

          expect(result.success).toBe(true)

          // Verify subscription stored in database
          const dbResult = await query(
            'SELECT endpoint, p256dh_key, auth_key FROM push_subscriptions WHERE user_id = $1',
            [authResult.userId]
          )

          expect(dbResult.rows.length).toBe(1)
          expect(dbResult.rows[0].endpoint).toBe(subscription.endpoint)
          expect(dbResult.rows[0].p256dh_key).toBe(subscription.keys.p256dh)
          expect(dbResult.rows[0].auth_key).toBe(subscription.keys.auth)
        }
      ),
      { numRuns: 10 }
    )
  })

  // Test: Unsubscribe removes push subscription
  test('Unsubscribe removes push subscription', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        pushSubscriptionGen,
        async (email, password, subscription) => {
          testEmails.push(email.toLowerCase())

          // Create user and subscribe
          const authResult = await authService.signUp(email, password)
          await notificationService.subscribeToPush(
            authResult.userId,
            subscription
          )

          // Verify subscription exists
          const beforeUnsubscribe = await query(
            'SELECT id FROM push_subscriptions WHERE user_id = $1',
            [authResult.userId]
          )
          expect(beforeUnsubscribe.rows.length).toBe(1)

          // Unsubscribe
          const result = await notificationService.unsubscribeFromPush(
            authResult.userId
          )
          expect(result.success).toBe(true)

          // Verify subscription removed
          const afterUnsubscribe = await query(
            'SELECT id FROM push_subscriptions WHERE user_id = $1',
            [authResult.userId]
          )
          expect(afterUnsubscribe.rows.length).toBe(0)
        }
      ),
      { numRuns: 10 }
    )
  })

  // Test: Duplicate subscription updates existing
  test('Duplicate subscription updates existing record', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        pushSubscriptionGen,
        pushSubscriptionGen,
        async (email, password, subscription1, subscription2) => {
          // Use same endpoint but different keys
          const sub2WithSameEndpoint = {
            ...subscription2,
            endpoint: subscription1.endpoint,
          }

          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)

          // Subscribe with first keys
          await notificationService.subscribeToPush(
            authResult.userId,
            subscription1
          )

          // Subscribe again with same endpoint but different keys
          await notificationService.subscribeToPush(
            authResult.userId,
            sub2WithSameEndpoint
          )

          // Should only have one subscription (updated)
          const dbResult = await query(
            'SELECT endpoint, p256dh_key, auth_key FROM push_subscriptions WHERE user_id = $1',
            [authResult.userId]
          )

          expect(dbResult.rows.length).toBe(1)
          expect(dbResult.rows[0].endpoint).toBe(subscription1.endpoint)
          expect(dbResult.rows[0].p256dh_key).toBe(subscription2.keys.p256dh)
          expect(dbResult.rows[0].auth_key).toBe(subscription2.keys.auth)
        }
      ),
      { numRuns: 10 }
    )
  })
})
