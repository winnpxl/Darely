// Run after npm run build:backend. Uses an isolated database, never local accounts.
process.env.SQLITE_PATH = ':memory:';
delete process.env.DATABASE_URL;
delete process.env.VERCEL;
process.env.JWT_SECRET = 'isolated-regression-check-secret';
const { default: assert } = await import('node:assert/strict');
const { signUp, signIn, verifyToken } = await import('../dist/services/authService.js');
const { pool: db, query } = await import('../dist/db/index.js');
const {updateUserPreferences} = await import('../dist/services/userService.js');
try {
 const first = await signUp('  Person@Example.com ', 'Reliable!2026');
 assert.equal(first.user.email, 'person@example.com');
 assert.ok(await verifyToken(first.token));
 assert.equal(first.user.displayName,'Preference');
 await updateUserPreferences(first.user.id,{displayName:'Tọ́lá',onboardingCompleted:true});
 assert.equal((await verifyToken(first.token)).displayName,'Tọ́lá');
 await assert.rejects(()=>updateUserPreferences(first.user.id,{displayName:'   '}));
 assert.ok((await query('SELECT COUNT(*) AS count FROM dares')).rows[0].count >= 80);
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
 const {getTodaysDare}=await import('../dist/services/dareService.js');
 const {completeDare}=await import('../dist/services/completionService.js');
 const assignments=await Promise.all(Array.from({length:5},()=>getTodaysDare(first.user.id)));
 assert.equal(new Set(assignments.map(a=>a.dare.id)).size,1);
 const completed=await Promise.all(Array.from({length:5},()=>completeDare(first.user.id,assignments[0].dare.id)));
 assert.ok(completed.every(c=>c.streak===1));
 assert.equal(db.prepare('SELECT total_completions AS n FROM users WHERE id=?').get(first.user.id).n,1);
 console.log('Signup and first-dare lifecycle regression checks passed');
} finally { db.close(); }
