import dotenv from 'dotenv'

dotenv.config()

// Use SQLite for development
export { db as pool, query, getClient } from './sqlite.js'

