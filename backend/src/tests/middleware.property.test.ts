import { describe, test, expect, afterEach } from 'vitest'
import * as fc from 'fast-check'
import * as authService from '../services/authService.js'
import { authenticate } from '../middleware/auth.js'
import { query } from '../db/index.js'
import { Request, Response, NextFunction } from 'express'

// Helper to clean up test data
async function cleanupTestUsers(emails: string[]) {
  if (emails.length === 0) return
  const placeholders = emails.map((_, i) => `$${i + 1}`).join(',')
  await query(`DELETE FROM users WHERE email IN (${placeholders})`, emails)
}

// Mock Express request/response
function createMockRequest(token?: string): Partial<Request> {
  return {
    headers: token ? { authorization: `Bearer ${token}` } : {},
  }
}

function createMockResponse(): Partial<Response> {
  const res: any = {}
  res.status = (code: number) => {
    res.statusCode = code
    return res
  }
  res.json = (data: any) => {
    res.body = data
    return res
  }
  return res
}

describe('JWT Middleware Property Tests', () => {
  const testEmails: string[] = []

  afterEach(async () => {
    await cleanupTestUsers(testEmails)
    testEmails.length = 0
  })

  test('Middleware attaches userId to request for valid tokens', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Create user and get token
          const result = await authService.signUp(email, password)

          // Create mock request with token
          const req = createMockRequest(result.token) as any
          const res = createMockResponse() as Response
          let nextCalled = false
          const next: NextFunction = () => {
            nextCalled = true
          }

          // Call middleware
          await authenticate(req, res, next)

          // Should attach userId to request
          expect(req.userId).toBe(result.userId)
          expect(nextCalled).toBe(true)
        }
      ),
      { numRuns: 10 }
    )
  })

  test('Middleware rejects requests without tokens', async () => {
    const req = createMockRequest() as any
    const res = createMockResponse() as Response
    let errorPassed: any = null
    const next: NextFunction = (error?: any) => {
      errorPassed = error
    }

    await authenticate(req, res, next)

    expect(errorPassed).toBeDefined()
    expect(errorPassed.name).toBe('AuthenticationError')
  })

  test('Middleware rejects invalid tokens', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 20, maxLength: 100 }),
        async (invalidToken) => {
          const req = createMockRequest(invalidToken) as any
          const res = createMockResponse() as Response
          let errorPassed: any = null
          const next: NextFunction = (error?: any) => {
            errorPassed = error
          }

          await authenticate(req, res, next)

          expect(errorPassed).toBeDefined()
          expect(errorPassed.name).toBe('AuthenticationError')
        }
      ),
      { numRuns: 10 }
    )
  })

  test('Middleware rejects tokens after sign-out', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 20 }),
        async (email, password) => {
          testEmails.push(email.toLowerCase())

          // Create user and get token
          const result = await authService.signUp(email, password)
          const token = result.token

          // Sign out (invalidates token)
          await authService.signOut(token)

          // Try to use token after sign-out
          const req = createMockRequest(token) as any
          const res = createMockResponse() as Response
          let errorPassed: any = null
          const next: NextFunction = (error?: any) => {
            errorPassed = error
          }

          await authenticate(req, res, next)

          expect(errorPassed).toBeDefined()
          expect(errorPassed.name).toBe('AuthenticationError')
        }
      ),
      { numRuns: 10 }
    )
  })
})
