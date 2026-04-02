import { describe, test, expect, afterEach } from 'vitest'
import * as fc from 'fast-check'
import * as authService from '../services/authService.js'
import * as dareService from '../services/dareService.js'
import * as completionService from '../services/completionService.js'
import { query } from '../db/index.js'

// Helper to clean up test data
async function cleanupTestUsers(emails: string[]) {
  if (emails.length === 0) return
  const placeholders = emails.map((_, i) => `$${i + 1}`).join(',')
  await query(`DELETE FROM users WHERE email IN (${placeholders})`, emails)
}

// Helper to get date N days ago
function getDateDaysAgo(daysAgo: number): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  return date.toISOString().split('T')[0]
}

describe('Streak Calculation Property Tests', () => {
  const testEmails: string[] = []

  afterEach(async () => {
    await cleanupTestUsers(testEmails)
    testEmails.length = 0
  })

  // Feature: darely-app, Property 13: Completion Records Timestamp
  test('Property 13: Completion records timestamp', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Create user and get dare
          const authResult = await authService.signUp(email, password)
          const dareResult = await dareService.getTodaysDare(authResult.userId)

          // Complete dare
          const beforeCompletion = new Date()
          const result = await completionService.completeDare(
            authResult.userId,
            dareResult.dare.id
          )
          const afterCompletion = new Date()

          // Should record timestamp
          expect(result.dareLog.completedAt).toBeDefined()
          const completedAt = new Date(result.dareLog.completedAt!)

          // Timestamp should be between before and after
          expect(completedAt.getTime()).toBeGreaterThanOrEqual(
            beforeCompletion.getTime()
          )
          expect(completedAt.getTime()).toBeLessThanOrEqual(
            afterCompletion.getTime()
          )
        }
      ),
      { numRuns: 10 }
    )
  })

  // Feature: darely-app, Property 14: Completion Increments Streak
  test('Property 14: Completion increments streak on consecutive days', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)
          const userId = authResult.userId

          // Simulate completion yesterday by setting last_active_date
          const yesterday = getDateDaysAgo(1)
          await query(
            'UPDATE users SET last_active_date = $1, current_streak = 1 WHERE id = $2',
            [yesterday, userId]
          )

          // Get today's dare and complete it
          const dareResult = await dareService.getTodaysDare(userId)
          const result = await completionService.completeDare(
            userId,
            dareResult.dare.id
          )

          // Streak should increment by 1
          expect(result.streak).toBe(2)

          // Verify in database
          const userResult = await query(
            'SELECT current_streak FROM users WHERE id = $1',
            [userId]
          )
          expect(userResult.rows[0].current_streak).toBe(2)
        }
      ),
      { numRuns: 10 }
    )
  })

  // Feature: darely-app, Property 15: Consecutive Completions Maintain Streak
  test('Property 15: Consecutive completions maintain streak', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        fc.integer({ min: 2, max: 7 }),
        async (email, password, numDays) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)
          const userId = authResult.userId

          // Simulate consecutive completions
          let expectedStreak = 0
          for (let i = numDays - 1; i >= 0; i--) {
            const date = getDateDaysAgo(i)

            // Set last_active_date to previous day
            if (i < numDays - 1) {
              const prevDate = getDateDaysAgo(i + 1)
              await query(
                'UPDATE users SET last_active_date = $1, current_streak = $2 WHERE id = $3',
                [prevDate, expectedStreak, userId]
              )
            }

            // Create dare log for this date
            const dareResult = await query(
              'SELECT id FROM dares WHERE mode = $1 LIMIT 1',
              ['chill']
            )
            const dareId = dareResult.rows[0].id

            await query(
              `INSERT INTO dare_logs (user_id, dare_id, assigned_date, mode_at_completion, was_completed)
               VALUES ($1, $2, $3, $4, $5)
               ON CONFLICT (user_id, assigned_date) DO NOTHING`,
              [userId, dareId, date, 'chill', false]
            )

            // Complete dare
            const result = await completionService.completeDare(userId, dareId)
            expectedStreak++

            // Streak should accumulate
            expect(result.streak).toBe(expectedStreak)
          }

          // Final streak should equal number of days
          const userResult = await query(
            'SELECT current_streak FROM users WHERE id = $1',
            [userId]
          )
          expect(userResult.rows[0].current_streak).toBe(numDays)
        }
      ),
      { numRuns: 5 }
    )
  })

  // Feature: darely-app, Property 16: Missed Day Resets Streak
  test('Property 16: Missed day resets streak', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        fc.integer({ min: 2, max: 10 }),
        async (email, password, daysAgo) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)
          const userId = authResult.userId

          // Set last_active_date to more than 1 day ago
          const oldDate = getDateDaysAgo(daysAgo)
          await query(
            'UPDATE users SET last_active_date = $1, current_streak = 5 WHERE id = $2',
            [oldDate, userId]
          )

          // Complete dare today
          const dareResult = await dareService.getTodaysDare(userId)
          const result = await completionService.completeDare(
            userId,
            dareResult.dare.id
          )

          // Streak should reset to 1
          expect(result.streak).toBe(1)

          // Verify in database
          const userResult = await query(
            'SELECT current_streak FROM users WHERE id = $1',
            [userId]
          )
          expect(userResult.rows[0].current_streak).toBe(1)
        }
      ),
      { numRuns: 10 }
    )
  })

  // Feature: darely-app, Property 17: One Completion Per Dare Per Day
  test('Property 17: One completion per dare per day', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Create user and get dare
          const authResult = await authService.signUp(email, password)
          const dareResult = await dareService.getTodaysDare(authResult.userId)

          // Complete dare first time
          await completionService.completeDare(
            authResult.userId,
            dareResult.dare.id
          )

          // Try to complete again
          await expect(
            completionService.completeDare(
              authResult.userId,
              dareResult.dare.id
            )
          ).rejects.toThrow('Dare already completed today')
        }
      ),
      { numRuns: 10 }
    )
  })

  // Test: Longest streak updates when current exceeds it
  test('Longest streak updates when current exceeds it', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)
          const userId = authResult.userId

          // Set initial longest streak
          await query(
            'UPDATE users SET longest_streak = 3, current_streak = 3, last_active_date = $1 WHERE id = $2',
            [getDateDaysAgo(1), userId]
          )

          // Complete dare today (should increment to 4)
          const dareResult = await dareService.getTodaysDare(userId)
          await completionService.completeDare(userId, dareResult.dare.id)

          // Longest streak should update
          const userResult = await query(
            'SELECT current_streak, longest_streak FROM users WHERE id = $1',
            [userId]
          )
          expect(userResult.rows[0].current_streak).toBe(4)
          expect(userResult.rows[0].longest_streak).toBe(4)
        }
      ),
      { numRuns: 10 }
    )
  })
})
