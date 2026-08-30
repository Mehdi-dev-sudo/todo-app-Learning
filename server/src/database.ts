import initSqlJs, { type Database } from 'sql.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'taskmaster.db');

let db: Database;
let initialized = false;

export async function getDb(): Promise<Database> {
  if (!initialized) {
    const SQL = await initSqlJs();

    if (fs.existsSync(DB_PATH)) {
      const buffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(buffer);
    } else {
      db = new SQL.Database();
    }

    initSchema();
    initialized = true;
  }
  return db;
}

function initSchema() {
  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      text TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      priority TEXT NOT NULL DEFAULT 'medium',
      category TEXT NOT NULL DEFAULT 'none',
      due_date TEXT,
      tags TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      user_id TEXT NOT NULL DEFAULT 'default',
      completed_at TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS user_gamification (
      user_id TEXT PRIMARY KEY DEFAULT 'default',
      xp INTEGER NOT NULL DEFAULT 0,
      level INTEGER NOT NULL DEFAULT 1,
      current_streak INTEGER NOT NULL DEFAULT 0,
      longest_streak INTEGER NOT NULL DEFAULT 0,
      last_active_date TEXT,
      total_tasks_completed INTEGER NOT NULL DEFAULT 0,
      total_tasks_created INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      icon TEXT NOT NULL,
      xp_reward INTEGER NOT NULL DEFAULT 50,
      requirement_type TEXT NOT NULL,
      requirement_value INTEGER NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS user_achievements (
      user_id TEXT NOT NULL DEFAULT 'default',
      achievement_id TEXT NOT NULL,
      unlocked_at TEXT NOT NULL,
      PRIMARY KEY (user_id, achievement_id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL DEFAULT 'default',
      action TEXT NOT NULL,
      task_id TEXT,
      xp_earned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS collaborators (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      user_id TEXT NOT NULL DEFAULT 'default',
      last_seen TEXT NOT NULL,
      cursor_position TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS planner_suggestions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL DEFAULT 'default',
      date TEXT NOT NULL,
      task_id TEXT NOT NULL,
      score REAL NOT NULL,
      reason TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    )
  `);

  seedAchievements();
}

function seedAchievements() {
  const existing = db.exec('SELECT COUNT(*) as c FROM achievements');
  if (existing[0]?.values[0]?.[0] as number > 0) return;

  const achievements = [
    ['first_task', 'First Steps', 'Create your first task', '🌱', 10, 'tasks_created', 1],
    ['five_tasks', 'Getting Started', 'Create 5 tasks', '📝', 25, 'tasks_created', 5],
    ['ten_tasks', 'Task Master', 'Create 10 tasks', '📋', 50, 'tasks_created', 10],
    ['first_complete', 'First Victory', 'Complete your first task', '✅', 10, 'tasks_completed', 1],
    ['five_complete', 'On a Roll', 'Complete 5 tasks', '🔥', 30, 'tasks_completed', 5],
    ['ten_complete', 'Productive Pro', 'Complete 10 tasks', '⚡', 50, 'tasks_completed', 10],
    ['twentyfive_complete', 'Quarter Century', 'Complete 25 tasks', '🏆', 100, 'tasks_completed', 25],
    ['fifty_complete', 'Half Century', 'Complete 50 tasks', '👑', 200, 'tasks_completed', 50],
    ['streak_3', 'Three Day Streak', 'Maintain a 3-day streak', '🔥', 30, 'streak', 3],
    ['streak_7', 'Week Warrior', 'Maintain a 7-day streak', '💪', 75, 'streak', 7],
    ['streak_14', 'Fortnight Champion', 'Maintain a 14-day streak', '🌟', 150, 'streak', 14],
    ['streak_30', 'Monthly Master', 'Maintain a 30-day streak', '🏅', 500, 'streak', 30],
    ['level_5', 'Rising Star', 'Reach level 5', '⭐', 100, 'level', 5],
    ['level_10', 'Veteran', 'Reach level 10', '🎖️', 250, 'level', 10],
    ['level_25', 'Legend', 'Reach level 25', '💎', 500, 'level', 25],
    ['all_categories', 'Well Rounded', 'Use all task categories', '🎯', 75, 'categories_used', 6],
    ['high_priority_10', 'Priority Expert', 'Complete 10 high-priority tasks', '🔴', 60, 'high_priority_completed', 10],
  ];

  for (const a of achievements) {
    db.run(
      'INSERT INTO achievements (id, name, description, icon, xp_reward, requirement_type, requirement_value) VALUES (?, ?, ?, ?, ?, ?, ?)',
      a as any[]
    );
  }
}

export function saveDb() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

export function closeDb() {
  saveDb();
  if (db) {
    db.close();
  }
}

// Auto-save periodically
setInterval(() => {
  if (initialized) saveDb();
}, 5000);
