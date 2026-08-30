import { getDb } from './database.js';
import { v4 as uuidv4 } from 'uuid';

interface PlannerTask {
  id: string;
  text: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  due_date: string | null;
  created_at: string;
  completed: number;
}

interface ScoredTask extends PlannerTask {
  score: number;
  reason: string;
  urgency: number;
  importance: number;
  freshness: number;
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

export async function generateDailyPlan(userId: string, date?: string): Promise<ScoredTask[]> {
  const db = await getDb();
  const targetDate = date || new Date().toISOString().split('T')[0];

  const tasks = queryAll(db,
    'SELECT * FROM tasks WHERE user_id = ? AND completed = 0 ORDER BY created_at DESC',
    [userId]
  ) as PlannerTask[];

  if (tasks.length === 0) return [];

  const scoredTasks = tasks.map(task => scoreTask(task, targetDate));
  scoredTasks.sort((a, b) => b.score - a.score);

  db.run('DELETE FROM planner_suggestions WHERE user_id = ? AND date = ?', [userId, targetDate]);

  const topTasks = scoredTasks.slice(0, Math.min(10, scoredTasks.length));
  for (const task of topTasks) {
    db.run(
      'INSERT INTO planner_suggestions (id, user_id, date, task_id, score, reason, completed, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)',
      [uuidv4(), userId, targetDate, task.id, task.score, task.reason, new Date().toISOString()]
    );
  }

  return topTasks;
}

function scoreTask(task: PlannerTask, targetDate: string): ScoredTask {
  const now = new Date();
  const target = new Date(targetDate);

  // Urgency (0-40)
  let urgency = 0;
  let urgencyReason = '';

  if (task.due_date) {
    const due = new Date(task.due_date);
    const daysUntilDue = Math.ceil((due.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntilDue < 0) { urgency = 40; urgencyReason = `Overdue by ${Math.abs(daysUntilDue)} day(s)`; }
    else if (daysUntilDue === 0) { urgency = 38; urgencyReason = 'Due today'; }
    else if (daysUntilDue === 1) { urgency = 35; urgencyReason = 'Due tomorrow'; }
    else if (daysUntilDue <= 3) { urgency = 28; urgencyReason = `Due in ${daysUntilDue} days`; }
    else if (daysUntilDue <= 7) { urgency = 18; urgencyReason = `Due in ${daysUntilDue} days`; }
    else { urgency = 5; urgencyReason = `Due in ${daysUntilDue} days`; }
  } else {
    urgency = 3; urgencyReason = 'No deadline set';
  }

  // Importance (0-35)
  let importance = 0;
  let importanceReason = '';
  switch (task.priority) {
    case 'high': importance = 35; importanceReason = 'High priority'; break;
    case 'medium': importance = 20; importanceReason = 'Medium priority'; break;
    case 'low': importance = 8; importanceReason = 'Low priority'; break;
  }

  // Freshness (0-15)
  const createdDate = new Date(task.created_at);
  const daysSinceCreation = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
  let freshness = 0;
  let freshnessReason = '';

  if (daysSinceCreation <= 1) { freshness = 15; freshnessReason = 'Just created'; }
  else if (daysSinceCreation <= 3) { freshness = 10; freshnessReason = 'Recently created'; }
  else if (daysSinceCreation <= 7) { freshness = 5; freshnessReason = 'Created this week'; }
  else { freshness = 2; freshnessReason = `Created ${daysSinceCreation} days ago`; }

  const categoryBonus = task.category !== 'none' ? 5 : 0;
  const totalScore = urgency + importance + freshness + categoryBonus;
  const maxPossible = 40 + 35 + 15 + 10;

  const reasons = [urgencyReason, importanceReason, freshnessReason];
  if (task.category !== 'none') reasons.push(`${task.category} task`);

  return {
    ...task,
    score: totalScore,
    reason: `${reasons.filter(Boolean).join(' • ')} (${Math.round((totalScore / maxPossible) * 100)}% match)`,
    urgency,
    importance,
    freshness,
  };
}

export async function getPlannerHistory(userId: string, days: number = 7) {
  const db = await getDb();
  const dates = [];
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
  }

  return dates.map(date => {
    const suggestions = queryAll(db,
      `SELECT ps.*, t.text, t.priority, t.category, t.completed
       FROM planner_suggestions ps JOIN tasks t ON ps.task_id = t.id
       WHERE ps.user_id = ? AND ps.date = ? ORDER BY ps.score DESC`,
      [userId, date]
    );
    return { date, suggestions };
  });
}
