import 'dotenv/config'
import dotenv from 'dotenv'
if (!process.env.DATABASE_URL && !process.env.SQLITE_PATH) {
  dotenv.config({ path: new URL('../../../.env.local', import.meta.url) })
}
import { AsyncLocalStorage } from 'node:async_hooks'
import pg from 'pg'

export type Query = (
  text: string,
  params?: any[]
) => Promise<{ rows: any[]; rowCount: number }>
const connectionString = process.env.DATABASE_URL
if (process.env.VERCEL && !connectionString)
  throw new Error('DATABASE_URL is required on Vercel')
// Keep SQL DATE values as YYYY-MM-DD, rather than converting to server-local Date objects.
pg.types.setTypeParser(1082, (value) => value)
const postgres = connectionString
  ? new pg.Pool({
      connectionString,
      max: 3,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 10000,
    })
  : null
postgres?.on('error', (error) =>
  console.error('Idle PostgreSQL connection failed:', error.message)
)
const sqlite = postgres ? null : await import('./sqlite.js')
const context = new AsyncLocalStorage<Query>()
let sqliteTail: Promise<unknown> = Promise.resolve()
async function serialized<T>(work: () => Promise<T>): Promise<T> {
  const result = sqliteTail.then(work, work)
  sqliteTail = result.catch(() => {})
  return result
}
export const query: Query = async (text, params = []) => {
  const active = context.getStore()
  if (active) return active(text, params)
  if (postgres) {
    const result = await postgres.query(text, params)
    return { rows: result.rows, rowCount: result.rowCount ?? 0 }
  }
  return serialized(() => sqlite!.query(text, params))
}
export async function transaction<T>(
  work: (execute: Query) => Promise<T>
): Promise<T> {
  if (context.getStore()) return work(context.getStore()!)
  if (postgres) {
    const client = await postgres.connect()
    const execute: Query = async (text, params) => {
      const result = await client.query(text, params)
      return { rows: result.rows, rowCount: result.rowCount ?? 0 }
    }
    try {
      await client.query('BEGIN')
      const result = await context.run(execute, () => work(execute))
      await client.query('COMMIT')
      return result
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  }
  return serialized(async () => {
    sqlite!.db.exec('BEGIN IMMEDIATE')
    try {
      const result = await context.run(sqlite!.query, () => work(sqlite!.query))
      sqlite!.db.exec('COMMIT')
      return result
    } catch (error) {
      sqlite!.db.exec('ROLLBACK')
      throw error
    }
  })
}
export const isPostgres = Boolean(postgres)
export async function closeDatabase() {
  if (postgres) await postgres.end()
  else if (sqlite!.db.open) sqlite!.db.close()
}
// Kept for the existing regression runner's SQLite-only fault injection.
export const pool = sqlite?.db as NonNullable<typeof sqlite>['db']
