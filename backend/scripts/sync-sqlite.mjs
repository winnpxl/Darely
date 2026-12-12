// One-way, insert-only transfer. Existing conflicting data aborts the entire transaction.
import dotenv from 'dotenv'
import Database from 'better-sqlite3'
import pg from 'pg'
import assert from 'node:assert/strict'
dotenv.config({ path: new URL('../../.env.local', import.meta.url) })
if (!process.env.DATABASE_URL) throw Error('DATABASE_URL is required')
const source = new Database(new URL('../darely.db', import.meta.url).pathname, { readonly: true })
const client = new pg.Client({ connectionString: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL })
pg.types.setTypeParser(1082, (value) => value)
const dryRun = !process.argv.includes('--apply')
const counts = {}
try {
  await client.connect()
  await client.query('BEGIN')
  await client.query('SELECT pg_advisory_xact_lock(78123091)')
  const dareIds = new Map()
  for (const dare of source.prepare('SELECT * FROM dares WHERE id IN (SELECT dare_id FROM dare_logs)').all()) {
    const match = await client.query('SELECT id FROM dares WHERE text=$1 AND mode=$2', [dare.text, dare.mode])
    if (match.rows.length > 1) throw Error('Ambiguous matching dare; transfer cancelled')
    if (!match.rows.length) {
      await client.query('INSERT INTO dares(id,text,detail_text,mode,category) VALUES($1,$2,$3,$4,$5)', [dare.id,dare.text,dare.detail_text,dare.mode,dare.category])
    }
    dareIds.set(dare.id, match.rows[0]?.id || dare.id)
  }
  // Sessions remain local: users sign in again with their existing passwords.
  for (const table of ['users', 'dare_logs', 'push_subscriptions']) {
    counts[table] = 0
    for (const original of source.prepare(`SELECT * FROM ${table}`).all()) {
      const row = { ...original }
      if (row.dare_id) row.dare_id = dareIds.get(row.dare_id)
      for (const key of ['notifications_enabled', 'onboarding_completed', 'was_completed']) {
        if (key in row && row[key] !== null) row[key] = Boolean(row[key])
      }
      for (const key of ['created_at', 'updated_at', 'completed_at']) {
        if (row[key] && !/[zZ]|[+-]\d\d:\d\d$/.test(row[key])) row[key] = row[key].replace(' ', 'T') + 'Z'
      }
      const keys = Object.keys(row)
      const values = Object.values(row)
      const result = await client.query(`INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map((_, i) => '$' + (i + 1)).join(',')}) ON CONFLICT DO NOTHING RETURNING id`, values)
      if (result.rowCount) counts[table]++
      else {
        const existing = await client.query(`SELECT * FROM ${table} WHERE id=$1`, [row.id])
        assert.equal(existing.rows.length, 1, `Conflicting ${table} identity; transfer cancelled`)
        for (const key of keys) {
          const actual = existing.rows[0][key]
          if (key.endsWith('_at') || key.endsWith('_date')) {
            assert.equal(actual == null ? null : new Date(actual).toISOString(), row[key] == null ? null : new Date(row[key]).toISOString(), `Conflicting ${table}.${key}`)
          } else assert.equal(actual, row[key], `Conflicting ${table}.${key}`)
        }
      }
    }
  }
  await client.query(dryRun ? 'ROLLBACK' : 'COMMIT')
  console.log(dryRun ? 'Dry run passed; rolled back' : 'Transfer committed', counts)
} catch (error) {
  await client.query('ROLLBACK').catch(() => {})
  throw error
} finally {
  source.close()
  await client.end()
}
