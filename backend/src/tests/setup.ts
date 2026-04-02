import dotenv from 'dotenv'
import { pool } from '../db/index.js'

// Load test environment variables
dotenv.config({ path: '.env.test' })

// Ensure we're using test database
if (!process.env.DB_NAME?.includes('test')) {
  console.warn(
    'Warning: Not using a test database. Set DB_NAME to include "test"'
  )
}

// Clean up after all tests
afterAll(async () => {
  await pool.end()
})
