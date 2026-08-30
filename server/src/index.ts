import express from 'express';
import cors from 'cors';
import { createServer } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { getDb, closeDb } from './database.js';
import { processTaskCompletion, processTaskCreation, processDailyGoal, getGamificationProfile } from './gamification.js';
import { generateDailyPlan, getPlannerHistory } from './planner.js';
import { v4 as uuidv4 } from 'uuid';

const PORT = process.env.PORT || 3001;
const app = express();
const server = createServer(app);

app.use(cors());
app.use(express.json());

// Helper for async route handlers
const asyncHandler = (fn: (req: any, res: any, next: any) => Promise<any>) =>
  (req: any, res: any, next: any) => Promise.resolve(fn(req, res, next)).catch(next);

// ============================================
// TASK ROUTES
// ============================================

app.get('/api/tasks', asyncHandler(async (req, res) => {
  const db = await getDb();
  const userId = (req.query.user_id as string) || 'default';
  const stmt = db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC');
  stmt.bind([userId]);
  const tasks: any[] = [];
  while (stmt.step()) tasks.push(stmt.getAsObject());
  stmt.free();
  res.json(tasks);
}));

app.post('/api/tasks', asyncHandler(async (req, res) => {
  const db = await getDb();
  const { text, priority = 'medium', category = 'none', due_date = null, tags = [], user_id = 'default' } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Task text is required' });
  }

  const id = uuidv4();
  const now = new Date().toISOString();

  db.run(
    'INSERT INTO tasks (id, text, completed, priority, category, due_date, tags, user_id, created_at, updated_at) VALUES (?, ?, 0, ?, ?, ?, ?, ?, ?, ?)',
    [id, text.trim(), priority, category, due_date, JSON.stringify(tags), user_id, now, now]
  );

  const stmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
  stmt.bind([id]);
  stmt.step();
  const task = stmt.getAsObject();
  stmt.free();

  const gamification = await processTaskCreation(user_id);
  broadcast({ type: 'task_created', task, gamification });
  res.status(201).json({ task, gamification });
}));

app.put('/api/tasks/:id', asyncHandler(async (req, res) => {
  const db = await getDb();
  const { id } = req.params;
  const updates = req.body;

  const stmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
  stmt.bind([id]);
  if (!stmt.step()) { stmt.free(); return res.status(404).json({ error: 'Task not found' }); }
  stmt.free();

  const fields: string[] = [];
  const values: any[] = [];

  if (updates.text !== undefined) { fields.push('text = ?'); values.push(updates.text); }
  if (updates.priority !== undefined) { fields.push('priority = ?'); values.push(updates.priority); }
  if (updates.category !== undefined) { fields.push('category = ?'); values.push(updates.category); }
  if (updates.due_date !== undefined) { fields.push('due_date = ?'); values.push(updates.due_date); }
  if (updates.tags !== undefined) { fields.push('tags = ?'); values.push(JSON.stringify(updates.tags)); }
  if (updates.completed !== undefined) { fields.push('completed = ?'); values.push(updates.completed ? 1 : 0); }

  fields.push('updated_at = ?');
  values.push(new Date().toISOString());
  values.push(id);

  db.run(`UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`, values);

  const getStmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
  getStmt.bind([id]);
  getStmt.step();
  const updated = getStmt.getAsObject();
  getStmt.free();

  broadcast({ type: 'task_updated', task: updated });
  res.json(updated);
}));

app.patch('/api/tasks/:id/toggle', asyncHandler(async (req, res) => {
  const db = await getDb();
  const { id } = req.params;

  const stmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
  stmt.bind([id]);
  if (!stmt.step()) { stmt.free(); return res.status(404).json({ error: 'Task not found' }); }
  const task = stmt.getAsObject();
  stmt.free();

  const newCompleted = task.completed ? 0 : 1;
  const completedAt = newCompleted ? new Date().toISOString() : null;

  db.run('UPDATE tasks SET completed = ?, completed_at = ?, updated_at = ? WHERE id = ?',
    [newCompleted, completedAt, new Date().toISOString(), id]);

  const getStmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
  getStmt.bind([id]);
  getStmt.step();
  const updated = getStmt.getAsObject();
  getStmt.free();

  let gamification = null;
  if (newCompleted) {
    gamification = await processTaskCompletion(task.user_id as string, id, task.priority as string);
  }

  broadcast({ type: 'task_toggled', task: updated, gamification });
  res.json({ task: updated, gamification });
}));

app.delete('/api/tasks/:id', asyncHandler(async (req, res) => {
  const db = await getDb();
  const { id } = req.params;
  db.run('DELETE FROM tasks WHERE id = ?', [id]);
  broadcast({ type: 'task_deleted', taskId: id });
  res.json({ success: true });
}));

app.delete('/api/tasks/completed', asyncHandler(async (req, res) => {
  const db = await getDb();
  const userId = req.body.user_id || 'default';
  db.run('DELETE FROM tasks WHERE user_id = ? AND completed = 1', [userId]);
  broadcast({ type: 'tasks_cleared', userId });
  res.json({ success: true });
}));

// ============================================
// GAMIFICATION ROUTES
// ============================================

app.get('/api/gamification/profile', asyncHandler(async (req, res) => {
  const userId = (req.query.user_id as string) || 'default';
  const profile = await getGamificationProfile(userId);
  res.json(profile);
}));

app.post('/api/gamification/daily-goal', asyncHandler(async (req, res) => {
  const userId = req.body.user_id || 'default';
  const result = await processDailyGoal(userId);
  res.json(result);
}));

// ============================================
// AI PLANNER ROUTES
// ============================================

app.get('/api/planner/today', asyncHandler(async (req, res) => {
  const userId = (req.query.user_id as string) || 'default';
  const plan = await generateDailyPlan(userId);
  res.json(plan);
}));

app.get('/api/planner/history', asyncHandler(async (req, res) => {
  const userId = (req.query.user_id as string) || 'default';
  const days = parseInt(req.query.days as string) || 7;
  const history = await getPlannerHistory(userId, days);
  res.json(history);
}));

// ============================================
// COLLABORATION ROUTES
// ============================================

app.post('/api/collaborators/join', asyncHandler(async (req, res) => {
  const { name, user_id = 'default' } = req.body;
  const db = await getDb();
  const id = uuidv4();
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const now = new Date().toISOString();

  db.run('INSERT INTO collaborators (id, name, color, user_id, last_seen) VALUES (?, ?, ?, ?, ?)',
    [id, name, color, user_id, now]);

  broadcast({ type: 'collaborator_joined', collaborator: { id, name, color } });
  res.json({ id, name, color });
}));

app.get('/api/collaborators/active', asyncHandler(async (req, res) => {
  const db = await getDb();
  const stmt = db.prepare(`SELECT * FROM collaborators WHERE datetime(last_seen) > datetime('now', '-30 seconds')`);
  const collaborators: any[] = [];
  while (stmt.step()) collaborators.push(stmt.getAsObject());
  stmt.free();
  res.json(collaborators);
}));

// ============================================
// WEBSOCKET SERVER
// ============================================

const wss = new WebSocketServer({ server });
const clients = new Map<WebSocket, { id: string; name: string; color: string }>();

function broadcast(message: any, excludeClient?: WebSocket) {
  const data = JSON.stringify(message);
  wss.clients.forEach(client => {
    if (client !== excludeClient && client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

wss.on('connection', (ws) => {
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      switch (message.type) {
        case 'join':
          clients.set(ws, { id: message.id, name: message.name, color: message.color });
          const activeCollabs = Array.from(clients.values()).filter(c => c.id !== message.id);
          ws.send(JSON.stringify({ type: 'collaborators_list', collaborators: activeCollabs }));
          broadcast({ type: 'collaborator_joined', collaborator: { id: message.id, name: message.name, color: message.color } }, ws);
          break;
        case 'cursor_move':
          const client = clients.get(ws);
          if (client) broadcast({ type: 'cursor_update', userId: client.id, position: message.position }, ws);
          break;
        case 'task_editing':
          const editor = clients.get(ws);
          if (editor) broadcast({ type: 'task_editing', userId: editor.id, userName: editor.name, taskId: message.taskId }, ws);
          break;
        case 'task_stop_editing':
          broadcast({ type: 'task_stop_editing', taskId: message.taskId }, ws);
          break;
      }
    } catch (err) {
      console.error('WebSocket message error:', err);
    }
  });

  ws.on('close', () => {
    const client = clients.get(ws);
    if (client) {
      broadcast({ type: 'collaborator_left', collaboratorId: client.id });
      clients.delete(ws);
    }
  });
});

// Cleanup stale collaborators
setInterval(async () => {
  const db = await getDb();
  db.run(`DELETE FROM collaborators WHERE datetime(last_seen) < datetime('now', '-1 minute')`);
}, 30000);

// ============================================
// START SERVER
// ============================================

async function start() {
  await getDb(); // Initialize DB
  server.listen(PORT, () => {
    console.log(`🚀 TaskMaster API running on http://localhost:${PORT}`);
    console.log(`📡 WebSocket running on ws://localhost:${PORT}`);
  });
}

start();

process.on('SIGTERM', () => { closeDb(); server.close(); });
process.on('SIGINT', () => { closeDb(); server.close(); process.exit(0); });
