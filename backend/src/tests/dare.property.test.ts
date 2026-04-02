import { describe, test, expect, afterEach } from 'vitest'
import * as fc from 'fast-check'
import * as authService from '../services/authService.js'
import * as dareService from '../services/dareService.js'
import { query } from '../db/index.js'
import { Mode } from '../types/index.js'

// Helper to clean up test data
async function cleanupTestUsers(emails: string[]) {
  if (emails.length === 0) return
  const placeholders = emails.map((_, i) => `$${i + 1}`).join(',')
  await query(`DELETE FROM users WHERE email IN (${placeholders})`, emails)
}

// Helper to get current date
function getCurrentDate(): string {
  return new Date().toISOString().split('T')[0]
}

describe('Dare Assignment Property Tests', () => {
  const testEmails: string[] = []

  afterEach(async () => {
    await cleanupTestUsers(testEmails)
    testEmails.length = 0
  })

  // Feature: darely-app, Property 7: New Day Assigns New Dare
  test('Property 7: New day assigns new dare', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)
          const userId = authResult.userId

          // Get today's dare (should assign new dare)
          const result = await dareService.getTodaysDare(userId)

          // Should return a dare
          expect(result.dare).toBeDefined()
          expect(result.dare.id).toBeDefined()
          expect(result.dare.text).toBeDefined()
          expect(result.isNew).toBe(true)

          // Verify dare log entry was created
          const today = getCurrentDate()
          const logResult = await query(
            'SELECT id FROM dare_logs WHERE user_id = $1 AND assigned_date = $2',
            [userId, today]
          )
          expect(logResult.rows.length).toBe(1)
        }
      ),
      { numRuns: 10 }
    )
  })

  // Feature: darely-app, Property 8: One Dare Per User Per Day
  test('Property 8: One dare per user per day', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)
          const userId = authResult.userId

          // Get today's dare multiple times
          const result1 = await dareService.getTodaysDare(userId)
          const result2 = await dareService.getTodaysDare(userId)
          const result3 = await dareService.getTodaysDare(userId)

          // Should return the same dare
          expect(result1.dare.id).toBe(result2.dare.id)
          expect(result2.dare.id).toBe(result3.dare.id)

          // First call should be new, subsequent calls should not be new
          expect(result1.isNew).toBe(true)
          expect(result2.isNew).toBe(false)
          expect(result3.isNew).toBe(false)

          // Verify only one dare log entry exists for today
          const today = getCurrentDate()
          const logResult = await query(
            'SELECT id FROM dare_logs WHERE user_id = $1 AND assigned_date = $2',
            [userId, today]
          )
          expect(logResult.rows.length).toBe(1)
        }
      ),
      { numRuns: 10 }
    )
  })

  // Feature: darely-app, Property 9: Dare Matches User Mode
  test('Property 9: Dare matches user mode', async () => {
    const modeGen = fc.constantFrom<Mode>('chill', 'chaos', 'wholesome')

    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        modeGen,
        async (email, password, mode) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)
          const userId = authResult.userId

          // Set user's mode
          await query('UPDATE users SET current_mode = $1 WHERE id = $2', [
            mode,
            userId,
          ])

          // Get today's dare
          const result = await dareService.getTodaysDare(userId)

          // Dare mode should match user's mode
          expect(result.dare.mode).toBe(mode)
        }
      ),
      { numRuns: 15 } // Test all three modes multiple times
    )
  })

  // Feature: darely-app, Property 10: Dare Persistence Until Change
  test('Property 10: Dare persistence until change', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        fc.integer({ min: 3, max: 10 }),
        async (email, password, numQueries) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)
          const userId = authResult.userId

          // Get today's dare
          const firstResult = await dareService.getTodaysDare(userId)
          const firstDareId = firstResult.dare.id

          // Query multiple times
          for (let i = 0; i < numQueries; i++) {
            const result = await dareService.getTodaysDare(userId)
            // Should always return the same dare
            expect(result.dare.id).toBe(firstDareId)
          }
        }
      ),
      { numRuns: 10 }
    )
  })
})
