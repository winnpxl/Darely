import { describe, test, expect, afterEach } from 'vitest'
import * as fc from 'fast-check'
import * as authService from '../services/authService.js'
import * as userService from '../services/userService.js'
import * as dareService from '../services/dareService.js'
import { query } from '../db/index.js'
import { Mode } from '../types/index.js'

// Helper to clean up test data
async function cleanupTestUsers(emails: string[]) {
  if (emails.length === 0) return
  const placeholders = emails.map((_, i) => `$${i + 1}`).join(',')
  await query(`DELETE FROM users WHERE email IN (${placeholders})`, emails)
}

describe('Mode Switch Property Tests', () => {
  const testEmails: string[] = []

  afterEach(async () => {
    await cleanupTestUsers(testEmails)
    testEmails.length = 0
  })

  // Feature: darely-app, Property 19: Mode Switch Assigns New Dare
  test('Property 19: Mode switch assigns new dare', async () => {
    const modeGen = fc.constantFrom<Mode>('chill', 'chaos', 'wholesome')

    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        modeGen,
        async (email, password, newMode) => {
          // Ensure new mode is different from default
          fc.pre(newMode !== 'chill')

          testEmails.push(email.toLowerCase())

          // Create user (default mode is 'chill')
          const authResult = await authService.signUp(email, password)

          // Get initial dare (will be 'chill' mode)
          const initialDare = await dareService.getTodaysDare(authResult.userId)
          expect(initialDare.dare.mode).toBe('chill')

          // Switch mode
          await userService.updateUserPreferences(authResult.userId, {
            mode: newMode,
          })

          // Spin for new dare with new mode
          const newDare = await dareService.spinForNewDare(
            authResult.userId,
            newMode
          )

          // New dare should match new mode
          expect(newDare.mode).toBe(newMode)

          // New dare should be different from initial dare
          expect(newDare.id).not.toBe(initialDare.dare.id)
        }
      ),
      { numRuns: 10 }
    )
  })

  // Test: Mode switch updates dare for existing assignment
  test('Mode switch replaces existing dare with new mode dare', async () => {
    const modes: Mode[] = ['chill', 'chaos', 'wholesome']

    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        fc.integer({ min: 0, max: 2 }),
        fc.integer({ min: 0, max: 2 }),
        async (email, password, mode1Index, mode2Index) => {
          // Ensure modes are different
          fc.pre(mode1Index !== mode2Index)

          const mode1 = modes[mode1Index]
          const mode2 = modes[mode2Index]

          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)

          // Set initial mode
          await userService.updateUserPreferences(authResult.userId, {
            mode: mode1,
          })

          // Get dare with first mode
          const dare1 = await dareService.getTodaysDare(authResult.userId)
          expect(dare1.dare.mode).toBe(mode1)

          // Switch to second mode
          await userService.updateUserPreferences(authResult.userId, {
            mode: mode2,
          })

          // Get new dare with second mode
          const dare2 = await dareService.spinForNewDare(
            authResult.userId,
            mode2
          )
          expect(dare2.mode).toBe(mode2)

          // Verify dare log was updated
          const today = new Date().toISOString().split('T')[0]
          const logResult = await query(
            'SELECT dare_id FROM dare_logs WHERE user_id = $1 AND assigned_date = $2',
            [authResult.userId, today]
          )
          expect(logResult.rows[0].dare_id).toBe(dare2.id)
        }
      ),
      { numRuns: 15 }
    )
  })
})
