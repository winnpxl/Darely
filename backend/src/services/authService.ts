import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { randomUUID } from 'crypto'
import { query, transaction } from '../db/index.js'
import {
  ValidationError,
  AuthenticationError,
} from '../middleware/errorHandler.js'
import { User, AuthResult } from '../types/index.js'

const SALT_ROUNDS = 10
const _JWT_SECRET = process.env.JWT_SECRET
if (!_JWT_SECRET) throw new Error('JWT_SECRET environment variable is required')
const JWT_SECRET: string = _JWT_SECRET
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || '30d'

// Email validation regex (RFC 5322 simplified)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Validate email format
function validateEmail(email: string): boolean {
  return (
    typeof email === 'string' && EMAIL_REGEX.test(email) && email.length <= 255
  )
}

// Validate password strength
function validatePassword(password: string): boolean {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    password.length <= 128 &&
    Buffer.byteLength(password, 'utf8') <= 72
  )
}

// Sign up new user
export async function signUp(
  email: string,
  password: string,
  timezone: string = 'UTC'
): Promise<AuthResult> {
  email = typeof email === 'string' ? email.trim().toLowerCase() : email
  timezone = validTimezone(timezone)
  // Validate email format
  if (!validateEmail(email)) {
    throw new ValidationError('Invalid email format')
  }

  // Validate password strength
  if (!validatePassword(password)) {
    throw new ValidationError(
      'Password must be at least 8 characters and no more than 72 UTF-8 bytes'
    )
  }

  // Check if email already exists
  const existingUser = await query('SELECT id FROM users WHERE email = $1', [
    email.toLowerCase(),
  ])

  if (existingUser.rows.length > 0) {
    throw new ValidationError('Email already exists')
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)

  // Generate UUID for new user
  const userId = randomUUID()

  // Sign before writing: configuration errors must not leave an unusable account.
  const token = jwt.sign({ userId }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
    jwtid: randomUUID(),
  } as jwt.SignOptions)
  const expiresAt = new Date((jwt.decode(token) as jwt.JwtPayload).exp! * 1000)
  let user: any
  try {
    user = await transaction(async (execute) => {
      const result = await execute(
        `INSERT INTO users
        (id, email, password_hash, current_mode, notifications_enabled, onboarding_completed, timezone)
        VALUES ($1, $2, $3, 'chill', false, false, $4) RETURNING *`,
        [userId, email, passwordHash, timezone]
      )
      const created = result.rows[0]
      await execute(
        'INSERT INTO user_sessions (id, user_id, token, expires_at) VALUES ($1, $2, $3, $4)',
        [randomUUID(), userId, token, expiresAt.toISOString()]
      )
      return created
    })
  } catch (error) {
    if (
      ['SQLITE_CONSTRAINT_UNIQUE', '23505'].includes(
        (error as { code?: string }).code || ''
      )
    ) {
      throw new ValidationError('Email already exists. Please sign in instead.')
    }
    throw error
  }

  return {
    userId: user.id,
    token,
    user: {
      id: user.id,
      email: user.email,
      displayName: user.display_name || 'Preference',
      currentStreak: user.current_streak || 0,
      longestStreak: user.longest_streak || 0,
      totalCompletions: user.total_completions || 0,
      currentMode: user.current_mode,
      notificationsEnabled: Boolean(user.notifications_enabled),
      onboardingCompleted: Boolean(user.onboarding_completed),
      timezone: user.timezone,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      lastActiveDate: user.last_active_date,
    },
  }
}

// Sign in existing user
export async function signIn(
  email: string,
  password: string,
  timezone?: string
): Promise<AuthResult> {
  email = typeof email === 'string' ? email.trim().toLowerCase() : email
  if (
    !validateEmail(email) ||
    typeof password !== 'string' ||
    !password ||
    Buffer.byteLength(password, 'utf8') > 72
  )
    throw new ValidationError('Enter a valid email and password')
  if (timezone !== undefined) timezone = validTimezone(timezone)
  // Validate inputs
  if (!email || !password) {
    throw new ValidationError('Email and password are required')
  }

  // Find user by email
  const result = await query(
    `SELECT id, email, password_hash, current_streak, longest_streak, 
            total_completions, current_mode, notifications_enabled, 
            onboarding_completed, timezone, created_at, updated_at, last_active_date
     FROM users WHERE email = $1`,
    [email.toLowerCase()]
  )

  if (result.rows.length === 0) {
    throw new AuthenticationError('Invalid email or password')
  }

  const user = result.rows[0] as any

  // Verify password
  const isValidPassword = await bcrypt.compare(password, user.password_hash)

  if (!isValidPassword) {
    throw new AuthenticationError('Invalid email or password')
  }

  // Generate JWT token
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
    jwtid: randomUUID(),
  } as jwt.SignOptions)

  // Calculate expiration date
  const expiresAt = new Date((jwt.decode(token) as jwt.JwtPayload).exp! * 1000)

  // Generate session ID
  const sessionId = randomUUID()

  // Update session
  await query(
    `INSERT INTO user_sessions (id, user_id, token, expires_at)
     VALUES ($1, $2, $3, $4)`,
    [sessionId, user.id, token, expiresAt.toISOString()]
  )

  // Update timezone if provided
  if (timezone) {
    await query(
      'UPDATE users SET timezone = $1, updated_at = NOW() WHERE id = $2',
      [timezone, user.id]
    )
  }

  return {
    userId: user.id,
    token,
    user: {
      id: user.id,
      email: user.email,
      displayName: user.display_name || 'Preference',
      currentStreak: user.current_streak || 0,
      longestStreak: user.longest_streak || 0,
      totalCompletions: user.total_completions || 0,
      currentMode: user.current_mode,
      notificationsEnabled: Boolean(user.notifications_enabled),
      onboardingCompleted: Boolean(user.onboarding_completed),
      timezone: user.timezone,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      lastActiveDate: user.last_active_date,
    },
  }
}

// Sign out user
export async function signOut(token: string): Promise<void> {
  // Delete session
  await query('DELETE FROM user_sessions WHERE token = $1', [token])
}

// Verify JWT token
export async function verifyToken(
  token: string
): Promise<Omit<User, 'passwordHash'> | null> {
  try {
    // Verify JWT signature and expiration
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string }

    // Check if session exists and is not expired
    const sessionResult = await query(
      `SELECT user_id, expires_at FROM user_sessions 
       WHERE token = $1 AND expires_at > NOW()`,
      [token]
    )

    if (sessionResult.rows.length === 0) {
      return null
    }

    // Update last accessed time
    await query(
      `UPDATE user_sessions SET last_accessed_at = NOW() WHERE token = $1`,
      [token]
    )

    // Get user data
    const userResult = await query(
      `SELECT id, email, display_name, current_streak, longest_streak, total_completions,
              current_mode, notifications_enabled, onboarding_completed,
              timezone, created_at, updated_at, last_active_date
       FROM users WHERE id = $1`,
      [decoded.userId]
    )

    if (userResult.rows.length === 0) {
      return null
    }

    const user = userResult.rows[0] as any

    return {
      id: user.id,
      email: user.email,
      displayName: user.display_name || 'Preference',
      currentStreak: user.current_streak || 0,
      longestStreak: user.longest_streak || 0,
      totalCompletions: user.total_completions || 0,
      currentMode: user.current_mode,
      notificationsEnabled: Boolean(user.notifications_enabled),
      onboardingCompleted: Boolean(user.onboarding_completed),
      timezone: user.timezone,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      lastActiveDate: user.last_active_date,
    }
  } catch (error) {
    return null
  }
}

function validTimezone(value: unknown): string {
  if (value === undefined || value === null || value === '') return 'UTC'
  if (typeof value !== 'string') throw new ValidationError('Invalid timezone')
  try {
    new Intl.DateTimeFormat('en', { timeZone: value })
    return value
  } catch {
    return 'UTC'
  }
}
