import Database from 'better-sqlite3';
import { nigerianDares } from './nigerianDares.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { randomUUID } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// A function's local filesystem cannot persist accounts across invocations.
if (process.env.VERCEL) {
  throw new Error('Deployment requires a hosted database adapter; local SQLite is not supported on Vercel.')
}

// Create database file in backend directory
const dbPath = process.env.SQLITE_PATH || join(__dirname, '../../darely.db');

// Initialize SQLite database
export const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');
db.pragma('journal_mode = WAL');

console.log('SQLite database initialized at:', dbPath);

// Initialize schema
function initializeSchema() {
  // Check if tables exist
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  
  if (tables.length === 0) {
    console.log('Initializing database schema...');
    
    // Create users table
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        current_streak INTEGER DEFAULT 0,
        longest_streak INTEGER DEFAULT 0,
        total_completions INTEGER DEFAULT 0,
        current_mode TEXT DEFAULT 'chill',
        notifications_enabled INTEGER DEFAULT 0,
        onboarding_completed INTEGER DEFAULT 0,
        timezone TEXT DEFAULT 'UTC',
        last_active_date TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create dares table
    db.exec(`
      CREATE TABLE IF NOT EXISTS dares (
        id TEXT PRIMARY KEY,
        text TEXT NOT NULL,
        detail_text TEXT,
        mode TEXT NOT NULL,
        category TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create dare_logs table
    db.exec(`
      CREATE TABLE IF NOT EXISTS dare_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        dare_id TEXT NOT NULL,
        assigned_date TEXT NOT NULL,
        completed_at TEXT,
        was_completed INTEGER DEFAULT 0,
        mode_at_completion TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (dare_id) REFERENCES dares(id),
        UNIQUE(user_id, assigned_date)
      );
    `);

    // Create user_sessions table
    db.exec(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        token TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        last_accessed_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    // Create push_subscriptions table
    db.exec(`
      CREATE TABLE IF NOT EXISTS push_subscriptions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        endpoint TEXT NOT NULL,
        p256dh_key TEXT NOT NULL,
        auth_key TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(user_id, endpoint)
      );
    `);

    // Create indexes
    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_dare_logs_user_date ON dare_logs(user_id, assigned_date);
      CREATE INDEX IF NOT EXISTS idx_dare_logs_user_completed ON dare_logs(user_id, was_completed);
      CREATE INDEX IF NOT EXISTS idx_dares_mode ON dares(mode);
      CREATE INDEX IF NOT EXISTS idx_sessions_token ON user_sessions(token);
      CREATE INDEX IF NOT EXISTS idx_sessions_user ON user_sessions(user_id);
    `);

    console.log('Schema initialized successfully');
    
    // Seed data
    seedData();
  } else {
    console.log('Database schema already exists. Checking for migrations...');
    
    // Migration: Add timezone column to users table if it doesn't exist
    const tableInfo = db.prepare("PRAGMA table_info(users)").all() as any[];
    const hasTimezone = tableInfo.some(column => column.name === 'timezone');
    
    if (!hasTimezone) {
      console.log('Adding timezone column to users table...');
      db.exec("ALTER TABLE users ADD COLUMN timezone TEXT DEFAULT 'UTC'");
    }
  }
}

function seedData() {
  console.log('Seeding database with sample dares...');
  
  const dares = [
    // Chill mode dares
    { id: randomUUID(), text: 'Take 5 deep breaths', detail_text: 'Find a quiet spot and breathe deeply', mode: 'chill' },
    { id: randomUUID(), text: 'Stretch for 2 minutes', detail_text: 'Simple stretches to loosen up', mode: 'chill' },
    { id: randomUUID(), text: 'Drink a glass of water', detail_text: 'Stay hydrated!', mode: 'chill' },
    { id: randomUUID(), text: 'Look out the window for 1 minute', detail_text: 'Take a mental break', mode: 'chill' },
    { id: randomUUID(), text: 'Write down one thing you\'re grateful for', detail_text: 'Practice gratitude', mode: 'chill' },
    { id: randomUUID(), text: 'Listen to your favorite song', detail_text: 'Take a music break', mode: 'chill' },
    { id: randomUUID(), text: 'Take a 5-minute walk', detail_text: 'Get some fresh air', mode: 'chill' },
    { id: randomUUID(), text: 'Tidy up your desk', detail_text: 'Clear space, clear mind', mode: 'chill' },
    { id: randomUUID(), text: 'Make yourself a cup of tea', detail_text: 'Take a cozy break', mode: 'chill' },
    { id: randomUUID(), text: 'Close your eyes for 30 seconds', detail_text: 'Quick reset', mode: 'chill' },
    
    // Chaos mode dares
    { id: randomUUID(), text: 'Do 10 jumping jacks right now', detail_text: 'Get that energy out!', mode: 'chaos' },
    { id: randomUUID(), text: 'Text a random contact "hey"', detail_text: 'Reconnect spontaneously', mode: 'chaos' },
    { id: randomUUID(), text: 'Spin around 3 times', detail_text: 'Get dizzy!', mode: 'chaos' },
    { id: randomUUID(), text: 'Yell "YES!" as loud as you can', detail_text: 'Release that energy!', mode: 'chaos' },
    { id: randomUUID(), text: 'Dance for 30 seconds', detail_text: 'No music needed!', mode: 'chaos' },
    { id: randomUUID(), text: 'Run up and down the stairs', detail_text: 'Quick cardio burst!', mode: 'chaos' },
    { id: randomUUID(), text: 'Do a silly face in the mirror', detail_text: 'Make yourself laugh', mode: 'chaos' },
    { id: randomUUID(), text: 'Challenge someone to rock-paper-scissors', detail_text: 'Best of 3!', mode: 'chaos' },
    { id: randomUUID(), text: 'Sing the chorus of a song out loud', detail_text: 'Belt it out!', mode: 'chaos' },
    { id: randomUUID(), text: 'Do 5 burpees', detail_text: 'Full body explosion!', mode: 'chaos' },
    
    // Wholesome mode dares
    { id: randomUUID(), text: 'Compliment someone', detail_text: 'Make someone\'s day', mode: 'wholesome' },
    { id: randomUUID(), text: 'Send a thank you message', detail_text: 'Show appreciation', mode: 'wholesome' },
    { id: randomUUID(), text: 'Hold the door for someone', detail_text: 'Small act of kindness', mode: 'wholesome' },
    { id: randomUUID(), text: 'Share something that made you smile', detail_text: 'Spread joy', mode: 'wholesome' },
    { id: randomUUID(), text: 'Call a family member', detail_text: 'Check in on loved ones', mode: 'wholesome' },
    { id: randomUUID(), text: 'Leave a positive comment online', detail_text: 'Spread positivity', mode: 'wholesome' },
    { id: randomUUID(), text: 'Help someone with a small task', detail_text: 'Lend a hand', mode: 'wholesome' },
    { id: randomUUID(), text: 'Smile at a stranger', detail_text: 'Share warmth', mode: 'wholesome' },
    { id: randomUUID(), text: 'Write a kind note', detail_text: 'Brighten someone\'s day', mode: 'wholesome' },
    { id: randomUUID(), text: 'Donate something you don\'t need', detail_text: 'Give back', mode: 'wholesome' }
  ];

  const insert = db.prepare('INSERT INTO dares (id, text, detail_text, mode) VALUES (?, ?, ?, ?)');
  
  const insertMany = db.transaction((dares) => {
    for (const dare of dares) {
      insert.run(dare.id, dare.text, dare.detail_text, dare.mode);
    }
  });

  insertMany(dares);
  console.log(`Seeded ${dares.length} dares`);
}

// Initialize on import
initializeSchema();
if (!(db.prepare('PRAGMA table_info(users)').all() as {name:string}[]).some(c => c.name === 'display_name')) db.exec("ALTER TABLE users ADD COLUMN display_name TEXT NOT NULL DEFAULT 'Preference'");

// Helper function to execute queries (PostgreSQL-compatible interface)
export async function query(text: string, params: any[] = []) {
  const values: any[] = [];
  const sql = text.replace(/\$(\d+)/g, (_match, index) => {
    const value = params[Number(index) - 1];
    values.push(typeof value === 'boolean' ? Number(value) : value);
    return '?';
  }).replace(/NOW\(\)/gi, "datetime('now')");
  const bindings = /\$\d+/.test(text) ? values : params.map(value => typeof value === 'boolean' ? Number(value) : value);
  const statement = db.prepare(sql);
  if (statement.reader) {
    const rows = statement.all(...bindings);
    return { rows, rowCount: rows.length };
  }
  const result = statement.run(...bindings);
  return { rows: [], rowCount: result.changes };
}

// Helper function for transactions
export async function getClient() {
  // SQLite doesn't need connection pooling, return a mock client
  return {
    query: async (text: string, params?: any[]) => query(text, params),
    release: () => {}
  };
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Closing SQLite database...');
  db.close();
});

process.on('SIGINT', () => {
  console.log('Closing SQLite database...');
  db.close();
});

// Add the expanded catalogue once, including for existing local databases.
db.transaction(() => {
 const find=db.prepare('SELECT id FROM dares WHERE text=? AND mode=?');
 const insert=db.prepare('INSERT INTO dares(id,text,detail_text,mode,category) VALUES(?,?,?,?,?)');
 for(const dare of nigerianDares) if(!find.get(dare.text,dare.mode)) insert.run(randomUUID(),dare.text,dare.detail_text,dare.mode,dare.category);
})();
