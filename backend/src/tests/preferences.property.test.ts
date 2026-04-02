import { describe, test, expect, afterEach } from 'vitest'
import * as fc from 'fast-check'
import * as authService from '../services/authService.js'
import * as userService from '../services/userService.js'
import { query } from '../db/index.js'
import { Mode } from '../types/index.js'

// Helper to clean up test data
async function cleanupTestUsers(emails: string[]) {
  if (emails.length === 0) return
  const placeholders = emails.map((_, i) => `$${i + 1}`).join(',')
  await query(`DELETE FROM users WHERE email IN (${placeholders})`, emails)
}

describe('User Preferences Property Tests', () => {
  const testEmails: string[] = []

  afterEach(async () => {
    await cleanupTestUsers(testEmails)
    testEmails.length = 0
  })

  // Feature: darely-app, Property 18: Mode Switch Updates Active Mode
  test('Property 18: Mode switch updates active mode', async () => {
    const modeGen = fc.constantFrom<Mode>('chill', 'chaos', 'wholesome')

    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        modeGen,
        async (email, password, newMode) => {
          testEmails.push(email.toLowerCase())

          // Create user (default mode is 'chill')
          const authResult = await authService.signUp(email, password)

          // Update mode
          const updatedUser = await userService.updateUserPreferences(
            authResult.userId,
            { mode: newMode }
          )

          // Mode should be updated
          expect(updatedUser.currentMode).toBe(newMode)

          // Verify in database
          const dbResult = await query(
            'SELECT current_mode FROM users WHERE id = $1',
            [authResult.userId]
          )
          expect(dbResult.rows[0].current_mode).toBe(newMode)
        }
      ),
      { numRuns: 15 }
    )
  })

  // Feature: darely-app, Property 20: Mode Persists Across Sessions
  test('Property 20: Mode persists across sessions', async () => {
    const modeGen = fc.constantFrom<Mode>('chill', 'chaos', 'wholesome')

    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        modeGen,
        async (email, password, mode) => {
          testEmails.push(email.toLowerCase())

          // Create user and set mode
          const signUpResult = await authService.signUp(email, password)
          await userService.updateUserPreferences(signUpResult.userId, { mode })

          // Sign out
          await authService.signOut(signUpResult.token)

          // Sign in again
          const signInResult = await authService.signIn(email, password)

          // Mode should persist
          expect(signInResult.user.currentMode).toBe(mode)
        }
      ),
      { numRuns: 15 }
    )
  })

  // Feature: darely-app, Property 25: Notification Toggle Updates Preference
  test('Property 25: Notification toggle updates preference', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        fc.boolean(),
        async (email, password, notificationsEnabled) => {
          testEmails.push(email.toLowerCase())

          // Create user
          const authResult = await authService.signUp(email, password)

          // Update notification preference
          const updatedUser = await userService.updateUserPreferences(
            authResult.userId,
            { notificationsEnabled }
          )

          // Preference should be updated
          expect(updatedUser.notificationsEnabled).toBe(notificationsEnabled)

          // Verify in database
          const dbResult = await query(
            'SELECT notifications_enabled FROM users WHERE id = $1',
            [authResult.userId]
          )
          expect(dbResult.rows[0].notifications_enabled).toBe(
            notificationsEnabled
          )
        }
      ),
      { numRuns: 10 }
    )
  })

  // Feature: darely-app, Property 26: Preferences Persist Across Sessions
  test('Property 26: Preferences persist across sessions', async () => {
    const modeGen = fc.constantFrom<Mode>('chill', 'chaos', 'wholesome')

    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        modeGen,
        fc.boolean(),
        async (email, password, mode, notificationsEnabled) => {
          testEmails.push(email.toLowerCase())

          // Create user and set preferences
          const signUpResult = await authService.signUp(email, password)
          await userService.updateUserPreferences(signUpResult.userId, {
            mode,
            notificationsEnabled,
          })

          // Sign out
          await authService.signOut(signUpResult.token)

          // Sign in again
          const signInResult = await authService.signIn(email, password)

          // All preferences should persist
          expect(signInResult.user.currentMode).toBe(mode)
          expect(signInResult.user.notificationsEnabled).toBe(
            notificationsEnabled
          )
        }
      ),
      { numRuns: 15 }
    )
  })
})
