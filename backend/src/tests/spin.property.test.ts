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

describe('Spin Functionality Property Tests', () => {
  const testEmails: string[] = []

  afterEach(async () => {
    await cleanupTestUsers(testEmails)
    testEmails.length = 0
  })

  // Feature: darely-app, Property 11: Spin Assigns Different Dare
  test('Property 11: Spin assigns different dare', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)
          const userId = authResult.userId

          // Get today's dare
          const firstResult = await dareService.getTodaysDare(userId)
          const firstDareId = firstResult.dare.id

          // Spin for new dare
          const newDare = await dareService.spinForNewDare(userId)

          // Should return a different dare
          expect(newDare.id).not.toBe(firstDareId)

          // Verify dare log was updated
          const today = getCurrentDate()
          const logResult = await query(
            'SELECT dare_id FROM dare_logs WHERE user_id = $1 AND assigned_date = $2',
            [userId, today]
          )
          expect(logResult.rows.length).toBe(1)
          expect(logResult.rows[0].dare_id).toBe(newDare.id)
        }
      ),
      { numRuns: 10 }
    )
  })

  // Feature: darely-app, Property 12: Unlimited Spins Allowed
  test('Property 12: Unlimited spins allowed', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        fc.integer({ min: 5, max: 15 }),
        async (email, password, numSpins) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)
          const userId = authResult.userId

          // Get initial dare
          await dareService.getTodaysDare(userId)

          // Spin multiple times
          const dareIds = new Set<string>()
          for (let i = 0; i < numSpins; i++) {
            const dare = await dareService.spinForNewDare(userId)
            dareIds.add(dare.id)
            // Each spin should succeed without error
            expect(dare.id).toBeDefined()
          }

          // Should have received multiple different dares
          // (with high probability given enough spins)
          if (numSpins >= 10) {
            expect(dareIds.size).toBeGreaterThan(1)
          }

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

  // Test: Spin respects user mode
  test('Spin assigns dare matching user mode', async () => {
    const modeGen = fc.constantFrom<Mode>('chill', 'chaos', 'wholesome')

    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        modeGen,
        fc.integer({ min: 2, max: 5 }),
        async (email, password, mode, numSpins) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)
          const userId = authResult.userId

          // Set user's mode
          await query('UPDATE users SET current_mode = $1 WHERE id = $2', [
            mode,
            userId,
          ])

          // Spin multiple times
          for (let i = 0; i < numSpins; i++) {
            const dare = await dareService.spinForNewDare(userId)
            // Each dare should match user's mode
            expect(dare.mode).toBe(mode)
          }
        }
      ),
      { numRuns: 15 }
    )
  })

  // Test: Spin updates dare log correctly
  test('Spin updates dare log with new dare', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)
          const userId = authResult.userId

          // Get initial dare
          const firstDare = await dareService.getTodaysDare(userId)

          // Spin for new dare
          const secondDare = await dareService.spinForNewDare(userId)

          // Verify dare log was updated (not created new)
          const today = getCurrentDate()
          const logResult = await query(
            'SELECT dare_id FROM dare_logs WHERE user_id = $1 AND assigned_date = $2',
            [userId, today]
          )

          expect(logResult.rows.length).toBe(1)
          expect(logResult.rows[0].dare_id).toBe(secondDare.id)
          expect(logResult.rows[0].dare_id).not.toBe(firstDare.dare.id)
        }
      ),
      { numRuns: 10 }
    )
  })
})
