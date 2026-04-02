import { describe, test, expect, beforeEach, afterEach } from 'vitest'
import * as fc from 'fast-check'
import * as authService from '../services/authService.js'
import { query } from '../db/index.js'

// Helper to clean up test data
async function cleanupTestUsers(emails: string[]) {
  if (emails.length === 0) return
  const placeholders = emails.map((_, i) => `$${i + 1}`).join(',')
  await query(`DELETE FROM users WHERE email IN (${placeholders})`, emails)
}

describe('Authentication Property Tests', () => {
  const testEmails: string[] = []

  afterEach(async () => {
    await cleanupTestUsers(testEmails)
    testEmails.length = 0
  })

  // Feature: darely-app, Property 1: Valid Sign-Up Creates User Account
  test('Property 1: Valid sign-up creates user account', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          const result = await authService.signUp(email, password)

          // Should create user with unique ID
          expect(result.userId).toBeDefined()
          expect(typeof result.userId).toBe('string')

          // Should return token
          expect(result.token).toBeDefined()
          expect(typeof result.token).toBe('string')

          // Should return user data
          expect(result.user.email).toBe(email.toLowerCase())
          expect(result.user.currentStreak).toBe(0)
          expect(result.user.currentMode).toBe('chill')

          // Verify user exists in database
          const dbResult = await query('SELECT id FROM users WHERE email = $1', [
            email.toLowerCase(),
          ])
          expect(dbResult.rows.length).toBe(1)
        }
      ),
      { numRuns: 10 } // Reduced for database operations
    )
  })

  // Feature: darely-app, Property 2: Invalid Sign-Up Displays Error
  test('Property 2: Invalid sign-up displays error', async () => {
    // Test invalid email formats
    const invalidEmails = fc.oneof(
      fc.constant('not-an-email'),
      fc.constant('missing@domain'),
      fc.constant('@nodomain.com'),
      fc.constant('spaces in@email.com')
    )

    await fc.assert(
      fc.asyncProperty(invalidEmails, fc.string(), async (email, password) => {
        await expect(authService.signUp(email, password)).rejects.toThrow()
      }),
      { numRuns: 10 }
    )

    // Test weak passwords
    const weakPasswords = fc.string({ maxLength: 7 })

    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        weakPasswords,
        async (email, password) => {
          await expect(authService.signUp(email, password)).rejects.toThrow(
            'Password must be between 8 and 128 characters'
          )
        }
      ),
      { numRuns: 10 }
    )
  })

  // Feature: darely-app, Property 3: Valid Sign-In Creates Session
  test('Property 3: Valid sign-in creates session', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // First create user
          await authService.signUp(email, password)

          // Then sign in
          const result = await authService.signIn(email, password)

          // Should return valid token
          expect(result.token).toBeDefined()
          expect(typeof result.token).toBe('string')

          // Should return user data
          expect(result.user.email).toBe(email.toLowerCase())

          // Verify session exists in database
          const sessionResult = await query(
            'SELECT id FROM user_sessions WHERE token = $1',
            [result.token]
          )
          expect(sessionResult.rows.length).toBe(1)
        }
      ),
      { numRuns: 10 }
    )
  })

  // Feature: darely-app, Property 4: Invalid Sign-In Displays Error
  test('Property 4: Invalid sign-in displays error', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, correctPassword, wrongPassword) => {
          // Ensure passwords are different
          fc.pre(correctPassword !== wrongPassword)

          testEmails.push(email.toLowerCase())

          // Create user with correct password
          await authService.signUp(email, correctPassword)

          // Try to sign in with wrong password
          await expect(
            authService.signIn(email, wrongPassword)
          ).rejects.toThrow('Invalid email or password')

          // Try to sign in with non-existent email
          await expect(
            authService.signIn('nonexistent@example.com', correctPassword)
          ).rejects.toThrow('Invalid email or password')
        }
      ),
      { numRuns: 10 }
    )
  })

  // Feature: darely-app, Property 6: Sign-Out Terminates Session
  test('Property 6: Sign-out terminates session', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Create user and sign in
          const signUpResult = await authService.signUp(email, password)
          const token = signUpResult.token

          // Verify session exists
          const beforeSignOut = await query(
            'SELECT id FROM user_sessions WHERE token = $1',
            [token]
          )
          expect(beforeSignOut.rows.length).toBe(1)

          // Sign out
          await authService.signOut(token)

          // Verify session is deleted
          const afterSignOut = await query(
            'SELECT id FROM user_sessions WHERE token = $1',
            [token]
          )
          expect(afterSignOut.rows.length).toBe(0)

          // Verify token is no longer valid
          const user = await authService.verifyToken(token)
          expect(user).toBeNull()
        }
      ),
      { numRuns: 10 }
    )
  })
})
