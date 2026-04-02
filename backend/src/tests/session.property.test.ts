import { describe, test, expect, afterEach } from 'vitest'
import * as fc from 'fast-check'
import * as authService from '../services/authService.js'
import { query } from '../db/index.js'

// Helper to clean up test data
async function cleanupTestUsers(emails: string[]) {
  if (emails.length === 0) return
  const placeholders = emails.map((_, i) => `$${i + 1}`).join(',')
  await query(`DELETE FROM users WHERE email IN (${placeholders})`, emails)
}

describe('Session Management Property Tests', () => {
  const testEmails: string[] = []

  afterEach(async () => {
    await cleanupTestUsers(testEmails)
    testEmails.length = 0
  })

  // Feature: darely-app, Property 5: Session Persistence Across Refreshes
  test('Property 5: Session persistence across refreshes', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Sign up and get token
          const signUpResult = await authService.signUp(email, password)
          const token = signUpResult.token

          // Simulate multiple "refreshes" by verifying token multiple times
          for (let i = 0; i < 5; i++) {
            const user = await authService.verifyToken(token)

            // Token should remain valid
            expect(user).not.toBeNull()
            expect(user?.id).toBe(signUpResult.userId)
            expect(user?.email).toBe(email.toLowerCase())
          }

          // Verify session still exists after multiple verifications
          const sessionResult = await query(
            'SELECT id FROM user_sessions WHERE token = $1',
            [token]
          )
          expect(sessionResult.rows.length).toBe(1)
        }
      ),
      { numRuns: 10 }
    )
  })

  // Feature: darely-app, Property 7: Session maintains user data consistency
  test('Property 7: Session maintains user data consistency', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Sign up
          const signUpResult = await authService.signUp(email, password)

          // Verify token returns same user data
          const verifiedUser = await authService.verifyToken(signUpResult.token)

          expect(verifiedUser).not.toBeNull()
          expect(verifiedUser?.id).toBe(signUpResult.user.id)
          expect(verifiedUser?.email).toBe(signUpResult.user.email)
          expect(verifiedUser?.currentStreak).toBe(
            signUpResult.user.currentStreak
          )
          expect(verifiedUser?.currentMode).toBe(signUpResult.user.currentMode)
        }
      ),
      { numRuns: 10 }
    )
  })
})
