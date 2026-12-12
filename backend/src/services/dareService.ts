import { randomUUID } from 'crypto'
import { query } from '../db/index.js'
import { Dare, DareAssignmentResult, Mode } from '../types/index.js'
import { NotFoundError, ValidationError } from '../middleware/errorHandler.js'

import { userDay } from './dayService.js'

// Check if user has a dare for current date
async function checkExistingDare(
  userId: string,
  date: string
): Promise<Dare | null> {
  const result = await query(
    `SELECT d.id, d.text, d.detail_text, d.mode, d.category, d.created_at
     FROM dare_logs dl
     JOIN dares d ON dl.dare_id = d.id
     WHERE dl.user_id = $1 AND dl.assigned_date = $2`,
    [userId, date]
  )

  if (result.rows.length === 0) {
    return null
  }

  const row = result.rows[0] as any
  return {
    id: row.id,
    text: row.text,
    detailText: row.detail_text,
    mode: row.mode,
    category: row.category,
    createdAt: row.created_at,
  }
}

// Select random dare from pool filtered by mode
async function selectRandomDare(
  mode: Mode,
  excludeDareId?: string
): Promise<Dare> {
  let queryText = `
    SELECT id, text, detail_text, mode, category, created_at
    FROM dares
    WHERE mode = $1
  `
  const params: any[] = [mode]

  // Exclude current dare if spinning
  if (excludeDareId) {
    queryText += ` AND id != $2`
    params.push(excludeDareId)
  }

  queryText += ` ORDER BY RANDOM() LIMIT 1`

  const result = await query(queryText, params)

  if (result.rows.length === 0) {
    throw new NotFoundError(`No dares available for mode: ${mode}`)
  }

  const row = result.rows[0] as any
  return {
    id: row.id,
    text: row.text,
    detailText: row.detail_text,
    mode: row.mode,
    category: row.category,
    createdAt: row.created_at,
  }
}

// Create dare log entry
async function createDareLog(
  userId: string,
  dareId: string,
  date: string,
  mode: Mode
): Promise<void> {
  const id = randomUUID()
  await query(
    `INSERT INTO dare_logs (id, user_id, dare_id, assigned_date, mode_at_completion, was_completed)
     VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT(user_id, assigned_date) DO NOTHING`,
    [id, userId, dareId, date, mode, 0]
  )
}

// Update dare log with new dare (for spin)
async function updateDareLog(
  userId: string,
  newDareId: string,
  date: string
): Promise<void> {
  await query(
    `UPDATE dare_logs
     SET dare_id = $1, mode_at_completion = (SELECT mode FROM dares WHERE id = $1)
     WHERE user_id = $2 AND assigned_date = $3 AND was_completed = false`,
    [newDareId, userId, date]
  )
}

// Get today's dare for user
export async function getTodaysDare(
  userId: string
): Promise<DareAssignmentResult> {
  const today = await userDay(userId)

  // Check if user already has a dare for today
  const existingDare = await checkExistingDare(userId, today)

  if (existingDare) {
    return {
      dare: existingDare,
      isNew: false,
    }
  }

  // Get user's current mode
  const userResult = await query(
    'SELECT current_mode FROM users WHERE id = $1',
    [userId]
  )

  if (userResult.rows.length === 0) {
    throw new NotFoundError('User not found')
  }

  const mode = (userResult.rows[0] as any).current_mode as Mode

  // Select random dare for user's mode
  const dare = await selectRandomDare(mode)

  // Create dare log entry
  await createDareLog(userId, dare.id, today, mode)

  return {
    dare: (await checkExistingDare(userId, today))!,
    isNew: true,
  }
}

// Spin for new dare
export async function spinForNewDare(
  userId: string,
  mode?: Mode
): Promise<Dare> {
  const today = await userDay(userId)

  // Get user's current mode if not provided
  let userMode = mode
  if (!userMode) {
    const userResult = await query(
      'SELECT current_mode FROM users WHERE id = $1',
      [userId]
    )

    if (userResult.rows.length === 0) {
      throw new NotFoundError('User not found')
    }

    userMode = (userResult.rows[0] as any).current_mode as Mode
  }

  const completed = await query('SELECT was_completed FROM dare_logs WHERE user_id=$1 AND assigned_date=$2', [userId, today])
  if ((completed.rows[0] as any)?.was_completed) throw new ValidationError('Today’s dare is complete. Your next daily dare arrives tomorrow.')

  // Get current dare for today (if exists)
  const currentDare = await checkExistingDare(userId, today)

  // Select new random dare, excluding current one
  const newDare = await selectRandomDare(userMode, currentDare?.id)

  // Update or create dare log
  if (currentDare) {
    await updateDareLog(userId, newDare.id, today)
  } else {
    await createDareLog(userId, newDare.id, today, userMode)
  }

  return newDare
}
