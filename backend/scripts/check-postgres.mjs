// Exercises PostgreSQL SQL and the application adapter against embedded PostgreSQL.
// Pool transport is substituted; a hosted TLS/network smoke test is still required.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import pg from 'pg'
const embedded = new PGlite()
await embedded.exec(
  await readFile(
    new URL('../src/db/migrations/001_initial.sql', import.meta.url),
    'utf8'
  )
)
await embedded.exec(
  await readFile(new URL('../src/db/seed.sql', import.meta.url), 'utf8')
)
// Re-applying schema must not remove existing data.
await embedded.exec(
  await readFile(
    new URL('../src/db/migrations/001_initial.sql', import.meta.url),
    'utf8'
  )
)
for (const file of ['002_display_name.sql','003_nigerian_dares.sql']) await embedded.exec(await readFile(new URL('../src/db/migrations/'+file,import.meta.url),'utf8'))
let tail = Promise.resolve()
async function acquire() {
  let release
  const prior = tail
  tail = new Promise((r) => (release = r))
  await prior
  return release
}
async function execute(text, params) {
  const r = await embedded.query(text, params)
  return { rows: r.rows, rowCount: r.affectedRows ?? r.rows.length }
}
pg.Pool = class {
  on() { return this; }
  async query(text, params) {
    const release = await acquire()
    try {
      return await execute(text, params)
    } finally {
      release()
    }
  }
  async connect() {
    const release = await acquire()
    return { query: execute, release }
  }
  async end() {}
}
process.env.DATABASE_URL = 'postgresql://isolated-test/embedded'
process.env.JWT_SECRET = 'isolated-postgres-regression-secret'
const { signUp, signIn, verifyToken } =
  await import('../dist/services/authService.js')
const { getTodaysDare } = await import('../dist/services/dareService.js')
const { completeDare } = await import('../dist/services/completionService.js')
const { updateUserPreferences, getUserHistory } =
  await import('../dist/services/userService.js')
const { transaction } = await import('../dist/db/index.js')
try {
  const account = await signUp(
    '  Postgres@Example.com ',
    'PostgresCheck!2026',
    'Africa/Lagos'
  )
  assert.equal(account.user.email, 'postgres@example.com')
  assert.equal((await verifyToken(account.token)).email, account.user.email)
  await signIn('POSTGRES@example.com', 'PostgresCheck!2026')
  const races = await Promise.allSettled([
    signUp('race@example.com', 'PostgresCheck!2026'),
    signUp('race@example.com', 'PostgresCheck!2026'),
  ])
  assert.equal(races.filter((r) => r.status === 'fulfilled').length, 1)
  await updateUserPreferences(account.user.id, {
    displayName: 'Temi',
    mode: 'chaos',
    notificationsEnabled: false,
  })
  assert.equal((await verifyToken(account.token)).displayName, 'Temi')
  await assert.rejects(() => updateUserPreferences(account.user.id, {displayName:'   '}))
  const dares = await Promise.all(
    Array.from({ length: 4 }, () => getTodaysDare(account.user.id))
  )
  assert.equal(new Set(dares.map((d) => d.dare.id)).size, 1)
  assert.equal(dares[0].dare.mode, 'chaos')
  const completions = await Promise.all(
    Array.from({ length: 4 }, () =>
      completeDare(account.user.id, dares[0].dare.id)
    )
  )
  assert.ok(completions.every((c) => c.streak === 1))
  const history = await getUserHistory(account.user.id)
  assert.equal(history.total, 1)
  assert.equal(history.history.length, 1)
  await assert.rejects(() =>
    transaction(async (q) => {
      await q('DELETE FROM dare_logs WHERE user_id=$1', [account.user.id])
      throw Error('force rollback')
    })
  )
  assert.equal((await getUserHistory(account.user.id)).total, 1)
  process.env.VERCEL = '1'
  const { default: app } = await import('../dist/index.js')
  const server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  try {
    const base = `http://127.0.0.1:${server.address().port}`
    async function request(path, method = 'GET', body, token) {
      const response = await fetch(base + path, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      })
      const data = await response.json()
      assert.ok(response.ok, `${method} ${path}: ${JSON.stringify(data)}`)
      return data
    }
    const signup = await request('/api/auth/signup', 'POST', {
      email: 'http@example.com',
      password: 'HttpCheck!2026',
      timezone: 'Africa/Lagos',
    })
    const verified = await request(
      '/api/auth/verify',
      'GET',
      undefined,
      signup.token
    )
    assert.equal(verified.user.currentMode, 'chill')
    assert.equal(verified.user.email, 'http@example.com')
    const prefs = await request(
      '/api/users/preferences',
      'PATCH',
      { displayName: 'Chiamaka', mode: 'wholesome', notificationsEnabled: false, onboardingCompleted:true },
      signup.token
    )
    assert.equal(prefs.user.currentMode, 'wholesome')
    assert.equal(prefs.user.displayName, 'Chiamaka')
    assert.equal(prefs.user.onboardingCompleted, true)
    assert.equal((await request('/api/auth/verify','GET',undefined,signup.token)).user.displayName,'Chiamaka')
    const deniedCron=await fetch(base+'/api/notifications/cron')
    assert.equal(deniedCron.status,401)
    process.env.CRON_SECRET='isolated-cron-test-secret'
    const unavailableCron=await fetch(base+'/api/notifications/cron',{headers:{Authorization:'Bearer isolated-cron-test-secret'}})
    assert.equal(unavailableCron.status,503)
    const pushConfig=await request('/api/notifications/config','GET',undefined,signup.token)
    assert.equal(typeof pushConfig.enabled,'boolean')
    assert.equal(pushConfig.privateKey,undefined)
    await request('/api/notifications/subscribe','POST',{subscription:{endpoint:'https://example.com/test-push',keys:{p256dh:'test-key',auth:'test-auth'}}},signup.token)
    await request('/api/notifications/subscribe','POST',{subscription:{endpoint:'https://example.com/test-push',keys:{p256dh:'updated-key',auth:'test-auth'}}},signup.token)
    await request('/api/notifications/unsubscribe','DELETE',undefined,signup.token)
    const today = await request(
      '/api/dares/today',
      'GET',
      undefined,
      signup.token
    )
    await request(
      '/api/dares/complete',
      'POST',
      { dareId: today.dare.id },
      signup.token
    )
    assert.equal(
      (await request('/api/users/history', 'GET', undefined, signup.token))
        .total,
      1
    )
    await request('/api/auth/signout', 'POST', {}, signup.token)
    const expired = await fetch(base + '/api/auth/verify', {
      headers: { Authorization: `Bearer ${signup.token}` },
    })
    assert.equal(expired.status, 401)
    console.log(
      'PASS HTTP: signup, normalized auth response, onboarding preferences, daily dare, completion, history, signout'
    )
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve()))
    )
  }
  console.log(
    'PASS embedded PostgreSQL: schema, seed, signup, login, verification, duplicate race, preferences, concurrent assignment, retry-safe completion, history, rollback'
  )
} finally {
  await embedded.close()
}
