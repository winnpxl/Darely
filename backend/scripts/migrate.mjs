import 'dotenv/config'
import dotenv from 'dotenv'
dotenv.config({ path: new URL('../../.env.local', import.meta.url) })
import pg from 'pg'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
if (!process.env.DATABASE_URL)
  throw new Error('Set DATABASE_URL before running db:migrate')
const client = new pg.Client({ connectionString: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL })
try {
  await client.connect()
  await client.query('BEGIN')
  await client.query('SELECT pg_advisory_xact_lock(78123091)')
  await client.query(
    'CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, checksum TEXT NOT NULL, applied_at TIMESTAMPTZ DEFAULT NOW())'
  )
  const name = '001_initial'
  const sql = await readFile(
    new URL('../src/db/migrations/001_initial.sql', import.meta.url),
    'utf8'
  )
  const checksum = createHash('sha256').update(sql).digest('hex')
  const prior = await client.query(
    'SELECT checksum FROM schema_migrations WHERE name=$1',
    [name]
  )
  if (prior.rows.length && prior.rows[0].checksum !== checksum)
    throw new Error(
      'Applied migration checksum changed; add a new migration instead'
    )
  if (!prior.rows.length) {
    await client.query(sql)
    await client.query(
      'INSERT INTO schema_migrations (name,checksum) VALUES ($1,$2)',
      [name, checksum]
    )
  }
  const seeded = await client.query(
    "SELECT name FROM schema_migrations WHERE name='001_seed'"
  )
  if (!seeded.rows.length) {
    const seed = await readFile(
      new URL('../src/db/seed.sql', import.meta.url),
      'utf8'
    )
    await client.query(seed)
    await client.query(
      "INSERT INTO schema_migrations(name,checksum) VALUES ('001_seed',$1)",
      [createHash('sha256').update(seed).digest('hex')]
    )
  }
  await client.query('COMMIT')
  console.log('PostgreSQL migrations and seed complete')
} catch (error) {
  await client.query('ROLLBACK').catch(() => {})
  throw error
} finally {
  await client.end()
}
