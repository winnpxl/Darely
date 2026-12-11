// Run after npm run build:backend. Uses an isolated database, never local accounts.
process.env.SQLITE_PATH = ':memory:';
process.env.JWT_SECRET = 'isolated-regression-check-secret';
const { default: assert } = await import('node:assert/strict');
const { signUp, signIn, verifyToken } = await import('../dist/services/authService.js');
const { pool: db, query } = await import('../dist/db/index.js');
try {
 const first = await signUp('  Person@Example.com ', 'Reliable!2026');
 assert.equal(first.user.email, 'person@example.com');
 assert.ok(await verifyToken(first.token));
 await signIn(' PERSON@example.com ', 'Reliable!2026');
 const results = await Promise.allSettled([signUp('race@example.com','Reliable!2026'),signUp('race@example.com','Reliable!2026')]);
 assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
 for (const [email,password] of [[{},'Reliable!2026'],['bad','Reliable!2026'],['valid@example.com',{}],['unicode@example.com','😀'.repeat(20)]]) {
  await assert.rejects(() => signUp(email,password));
 }
 db.exec("CREATE TRIGGER fail_session BEFORE INSERT ON user_sessions BEGIN SELECT RAISE(ABORT, 'injected failure'); END");
 await assert.rejects(() => signUp('rollback@example.com','Reliable!2026'));
 assert.equal(db.prepare('SELECT count(*) AS n FROM users WHERE email=?').get('rollback@example.com').n,0);
 db.exec('DROP TRIGGER fail_session');
 await signUp('rollback@example.com','Reliable!2026');
 const result = await query('SELECT $2 AS a, $1 AS b, $2 AS c',[1,2]);
 assert.deepEqual({...result.rows[0]},{a:2,b:1,c:2});
 console.log('Signup regression checks passed');
} finally { db.close(); }
