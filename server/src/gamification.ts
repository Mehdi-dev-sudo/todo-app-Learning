import { getDb } from './database.js';

const XP_PER_TASK_COMPLETE = 10;
const XP_PER_TASK_CREATE = 2;
const XP_STREAK_BONUS = 5;
const XP_HIGH_PRIORITY_BONUS = 5;
const XP_DAILY_GOAL_BONUS = 25;

export function calculateLevel(xp: number): number {
  return Math.floor(Math.sqrt(xp / 100)) + 1;
}

export function xpForNextLevel(level: number): number {
  return level * level * 100;
}

export function xpForCurrentLevel(level: number): number {
  return (level - 1) * (level - 1) * 100;
}

function queryAll(db: any, sql: string, params: any[] = []): any[] {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  const results: any[] = [];
  while (stmt.step()) results.push(stmt.getAsObject());
  stmt.free();
  return results;
}

function queryOne(db: any, sql: string, params: any[] = []): any | null {
  const results = queryAll(db, sql, params);
  return results[0] || null;
}

interface GamificationResult {
  xpEarned: number;
  newLevel: number;
  leveledUp: boolean;
  achievementsUnlocked: Array<{ id: string; name: string; icon: string; description: string; xp_reward: number }>;
  streak: number;
  totalXp: number;
}

export async function processTaskCompletion(userId: string, taskId: string, priority: string): Promise<GamificationResult> {
  const db = await getDb();
  let xpEarned = XP_PER_TASK_COMPLETE;

  if (priority === 'high') {
    xpEarned += XP_HIGH_PRIORITY_BONUS;
  }

  let gamification = queryOne(db, 'SELECT * FROM user_gamification WHERE user_id = ?', [userId]);
  if (!gamification) {
    const now = new Date().toISOString();
    db.run('INSERT INTO user_gamification (user_id, created_at, updated_at) VALUES (?, ?, ?)', [userId, now, now]);
    gamification = queryOne(db, 'SELECT * FROM user_gamification WHERE user_id = ?', [userId]);
  }

  const oldLevel = gamification.level;
  const newTotalXp = gamification.xp + xpEarned;
  const newLevel = calculateLevel(newTotalXp);
  const leveledUp = newLevel > oldLevel;

  const today = new Date().toISOString().split('T')[0];
  const lastActive = gamification.last_active_date;
  let newStreak = gamification.current_streak;

  if (lastActive !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (lastActive === yesterday) {
      newStreak += 1;
      if (newStreak >= 3) {
        xpEarned += XP_STREAK_BONUS * Math.min(newStreak, 10);
      }
    } else {
      newStreak = 1;
    }
  }

  const longestStreak = Math.max(newStreak, gamification.longest_streak);

  db.run(`
    UPDATE user_gamification SET
      xp = ?, level = ?, current_streak = ?, longest_streak = ?,
      last_active_date = ?, total_tasks_completed = total_tasks_completed + 1, updated_at = datetime('now')
    WHERE user_id = ?
  `, [newTotalXp, newLevel, newStreak, longestStreak, today, userId]);

  const now = new Date().toISOString();
  db.run(
    'INSERT INTO activity_log (user_id, action, task_id, xp_earned, created_at) VALUES (?, ?, ?, ?, ?)',
    [userId, 'complete', taskId, xpEarned, now]
  );

  const achievementsUnlocked = await checkAchievements(userId);

  return { xpEarned, newLevel, leveledUp, achievementsUnlocked, streak: newStreak, totalXp: newTotalXp };
}

export async function processTaskCreation(userId: string): Promise<GamificationResult> {
  const db = await getDb();

  let gamification = queryOne(db, 'SELECT * FROM user_gamification WHERE user_id = ?', [userId]);
  if (!gamification) {
    const now = new Date().toISOString();
    db.run('INSERT INTO user_gamification (user_id, created_at, updated_at) VALUES (?, ?, ?)', [userId, now, now]);
    gamification = queryOne(db, 'SELECT * FROM user_gamification WHERE user_id = ?', [userId]);
  }

  const newTotalXp = gamification.xp + XP_PER_TASK_CREATE;
  const newLevel = calculateLevel(newTotalXp);
  const leveledUp = newLevel > gamification.level;

  db.run(`
    UPDATE user_gamification SET xp = ?, level = ?, total_tasks_created = total_tasks_created + 1, updated_at = datetime('now')
    WHERE user_id = ?
  `, [newTotalXp, newLevel, userId]);

  const now = new Date().toISOString();
  db.run('INSERT INTO activity_log (user_id, action, task_id, xp_earned, created_at) VALUES (?, ?, NULL, ?, ?)',
    [userId, 'create', XP_PER_TASK_CREATE, now]);

  const achievementsUnlocked = await checkAchievements(userId);

  return { xpEarned: XP_PER_TASK_CREATE, newLevel, leveledUp, achievementsUnlocked, streak: gamification.current_streak, totalXp: newTotalXp };
}

export async function processDailyGoal(userId: string): Promise<GamificationResult> {
  const db = await getDb();

  let gamification = queryOne(db, 'SELECT * FROM user_gamification WHERE user_id = ?', [userId]);
  if (!gamification) {
    const now = new Date().toISOString();
    db.run('INSERT INTO user_gamification (user_id, created_at, updated_at) VALUES (?, ?, ?)', [userId, now, now]);
    gamification = queryOne(db, 'SELECT * FROM user_gamification WHERE user_id = ?', [userId]);
  }

  const newTotalXp = gamification.xp + XP_DAILY_GOAL_BONUS;
  const newLevel = calculateLevel(newTotalXp);

  db.run('UPDATE user_gamification SET xp = ?, level = ?, updated_at = datetime("now") WHERE user_id = ?',
    [newTotalXp, newLevel, userId]);

  const now = new Date().toISOString();
  db.run('INSERT INTO activity_log (user_id, action, task_id, xp_earned, created_at) VALUES (?, "daily_goal", NULL, ?, ?)',
    [userId, XP_DAILY_GOAL_BONUS, now]);

  return { xpEarned: XP_DAILY_GOAL_BONUS, newLevel, leveledUp: newLevel > gamification.level, achievementsUnlocked: await checkAchievements(userId), streak: gamification.current_streak, totalXp: newTotalXp };
}

async function checkAchievements(userId: string): Promise<Array<{ id: string; name: string; icon: string; description: string; xp_reward: number }>> {
  const db = await getDb();
  const unlocked: Array<{ id: string; name: string; icon: string; description: string; xp_reward: number }> = [];

  const gamification = queryOne(db, 'SELECT * FROM user_gamification WHERE user_id = ?', [userId]);
  if (!gamification) return unlocked;

  const highPrioRow = queryOne(db,
    'SELECT COUNT(*) as count FROM activity_log al LEFT JOIN tasks t ON al.task_id = t.id WHERE al.user_id = ? AND al.action = ? AND t.priority = ?',
    [userId, 'complete', 'high']
  );
  const categoriesRow = queryOne(db, 'SELECT COUNT(DISTINCT category) as count FROM tasks WHERE user_id = ? AND category != ?', [userId, 'none']);

  const stats: Record<string, number> = {
    tasks_completed: gamification.total_tasks_completed,
    tasks_created: gamification.total_tasks_created,
    streak: gamification.longest_streak,
    level: gamification.level,
    categories_used: categoriesRow?.count || 0,
    high_priority_completed: highPrioRow?.count || 0,
  };

  const allAchievements = queryAll(db, 'SELECT * FROM achievements');
  const existingRows = queryAll(db, 'SELECT achievement_id FROM user_achievements WHERE user_id = ?', [userId]);
  const existingIds = new Set(existingRows.map((a: any) => a.achievement_id));

  for (const a of allAchievements) {
    if (existingIds.has(a.id)) continue;
    const currentVal = stats[a.requirement_type] || 0;
    if (currentVal >= a.requirement_value) {
      const now = new Date().toISOString();
      db.run('INSERT INTO user_achievements (user_id, achievement_id, unlocked_at) VALUES (?, ?, ?)', [userId, a.id, now]);
      db.run('UPDATE user_gamification SET xp = xp + ? WHERE user_id = ?', [a.xp_reward, userId]);
      unlocked.push({ id: a.id, name: a.name, icon: a.icon, description: a.description, xp_reward: a.xp_reward });
    }
  }

  return unlocked;
}

export async function getGamificationProfile(userId: string) {
  const db = await getDb();

  let gamification = queryOne(db, 'SELECT * FROM user_gamification WHERE user_id = ?', [userId]);
  if (!gamification) {
    const now = new Date().toISOString();
    db.run('INSERT INTO user_gamification (user_id, created_at, updated_at) VALUES (?, ?, ?)', [userId, now, now]);
    gamification = queryOne(db, 'SELECT * FROM user_gamification WHERE user_id = ?', [userId]);
  }

  const achievements = queryAll(db,
    `SELECT a.id, a.name, a.description, a.icon, a.xp_reward, a.requirement_type, a.requirement_value, ua.unlocked_at
     FROM achievements a LEFT JOIN user_achievements ua ON a.id = ua.achievement_id AND ua.user_id = ?
     ORDER BY ua.unlocked_at DESC`
    , [userId]
  );

  const today = new Date().toISOString().split('T')[0];
  const todayRow = queryOne(db,
    `SELECT COUNT(*) as count FROM activity_log WHERE user_id = ? AND action = 'complete' AND DATE(created_at) = ?`,
    [userId, today]
  );

  return {
    xp: gamification.xp,
    level: gamification.level,
    currentStreak: gamification.current_streak,
    longestStreak: gamification.longest_streak,
    totalTasksCompleted: gamification.total_tasks_completed,
    totalTasksCreated: gamification.total_tasks_created,
    xpForNextLevel: xpForNextLevel(gamification.level),
    xpForCurrentLevel: xpForCurrentLevel(gamification.level),
    progressToNextLevel: gamification.xp - xpForCurrentLevel(gamification.level),
    achievements: achievements.map((a: any) => ({ ...a, unlocked: !!a.unlocked_at })),
    dailyGoal: {
      completed: todayRow?.count || 0,
      target: 5,
      bonusXp: XP_DAILY_GOAL_BONUS,
      achieved: (todayRow?.count || 0) >= 5,
    },
  };
}
