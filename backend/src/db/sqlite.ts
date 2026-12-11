import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { randomUUID } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create database file in backend directory
const dbPath = join(__dirname, '../../darely.db');

// Initialize SQLite database
export const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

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

// Helper function to execute queries (PostgreSQL-compatible interface)
export async function query(text: string, params?: any[]) {
  params = params?.map(value => typeof value === "boolean" ? Number(value) : value);
  const start = Date.now();
  
  try {
    // Convert PostgreSQL-style $1, $2 to SQLite-style ?
    let sqliteQuery = text.replace(/\$(\d+)/g, '?');
    
    // Handle NOW() function (SQLite uses datetime('now'))
    sqliteQuery = sqliteQuery.replace(/NOW\(\)/gi, "datetime('now')");
    
    console.log('Original query:', text.substring(0, 100));
    console.log('SQLite query:', sqliteQuery.substring(0, 100));
    
    // Handle RETURNING clause (SQLite doesn't support it directly)
    // Use dotall flag (s) to match across newlines
    const returningMatch = sqliteQuery.match(/RETURNING\s+([\s\S]+?)(?:;|$)/i);
    const hasReturning = returningMatch !== null;
    
    console.log('Has RETURNING:', hasReturning, returningMatch?.[1]?.substring(0, 50));
    
    if (hasReturning) {
      // Remove RETURNING clause (match across newlines)
      sqliteQuery = sqliteQuery.replace(/RETURNING\s+[\s\S]+?(?:;|$)/i, '');
      
      // Handle INSERT with RETURNING
      if (sqliteQuery.trim().toUpperCase().startsWith('INSERT')) {
        console.log('Processing INSERT with RETURNING');
        
        // Execute INSERT
        const stmt = db.prepare(sqliteQuery);
        const info = params ? stmt.run(...params) : stmt.run();
        
        console.log('INSERT info:', info);
        
        const tableName = sqliteQuery.match(/INTO\s+(\w+)/i)?.[1];
        
        // Clean up the RETURNING columns
        const returningColumns = returningMatch[1].trim().replace(/\s+/g, ' ');
        
        // Use rowid to be safe and independent of column names
        const selectQuery = `SELECT ${returningColumns} FROM ${tableName} WHERE rowid = ?`;
        
        console.log('INSERT with RETURNING:', { rowid: info.lastInsertRowid, tableName, selectQuery });
        
        const selectStmt = db.prepare(selectQuery);
        const row = selectStmt.get(info.lastInsertRowid);
        
        console.log('Retrieved row:', row);
        
        const duration = Date.now() - start;
        console.log('Executed INSERT with RETURNING', { duration, rows: 1 });
        
        return { rows: row ? [row] : [], rowCount: row ? 1 : 0 };
      }
      
      // Handle UPDATE with RETURNING
      if (sqliteQuery.trim().toUpperCase().startsWith('UPDATE')) {
        const stmt = db.prepare(sqliteQuery);
        const info = params ? stmt.run(...params) : stmt.run();
        
        // For UPDATE, we need to query the updated rows
        const tableName = sqliteQuery.match(/UPDATE\s+(\w+)/i)?.[1];
        const whereClause = sqliteQuery.match(/WHERE\s+(.+?)(?:;|$)/i)?.[1] || '1=1';
        
        const selectQuery = `SELECT ${returningMatch[1]} FROM ${tableName} WHERE ${whereClause}`;
        
        // Count how many placeholders are in the SELECT query (which comes from the WHERE clause)
        const placeholderCount = (selectQuery.match(/\?/g) || []).length;
        
        console.log('UPDATE with RETURNING:', { tableName, placeholderCount, selectQuery });
        
        const selectStmt = db.prepare(selectQuery);
        // Slice exactly the number of parameters needed for the WHERE clause
        const rows = params && placeholderCount > 0 
          ? selectStmt.all(...params.slice(-placeholderCount)) 
          : selectStmt.all();
        
        const duration = Date.now() - start;
        console.log('Executed UPDATE with RETURNING', { duration, rows: rows.length });
        
        return { rows, rowCount: info.changes };
      }
    }
    
    // Determine if it's a SELECT query
    const isSelect = sqliteQuery.trim().toUpperCase().startsWith('SELECT');
    
    let result;
    if (isSelect) {
      const stmt = db.prepare(sqliteQuery);
      const rows = params ? stmt.all(...params) : stmt.all();
      result = { rows, rowCount: rows.length };
    } else {
      const stmt = db.prepare(sqliteQuery);
      const info = params ? stmt.run(...params) : stmt.run();
      result = { rows: [], rowCount: info.changes };
    }
    
    const duration = Date.now() - start;
    console.log('Executed query', { text: sqliteQuery.substring(0, 50), duration, rows: result.rowCount });
    
    return result;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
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
