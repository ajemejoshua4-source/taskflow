import crypto from 'node:crypto';
import fs from 'node:fs/promises';

const sessions = new Map(); // token -> user id (cleared when the server restarts)
const fails = new Map();    // email -> { count, until }
const tasksFile = new URL('./tasks.json', import.meta.url);
const owner = task => String(task.ownerId || task.userId);

export default async function security(req, res, next) {
  const send = res.json.bind(res);

  if (req.path === '/api/login') {
    const key = String(req.body?.email || '').trim().toLowerCase();
    const record = fails.get(key);
    if (record?.count >= 5 && Date.now() < record.until)
      return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
    res.json = data => {
      if (res.statusCode === 401) fails.set(key, { count: (record && Date.now() < record.until ? record.count : 0) + 1, until: Date.now() + 900000 });
      if (res.statusCode !== 200) return send(data);
      fails.delete(key);
      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(token, String(data.id));
      return send({ ...data, token });
    };
    return next();
  }

  if (!req.path.startsWith('/api/tasks')) return next();

  const user = sessions.get((req.headers.authorization || '').replace('Bearer ', ''));
  if (!user) return res.status(401).json({ error: 'Please sign in.' });

  if (req.body) { delete req.body.id; delete req.body.userId; delete req.body.ownerId; }
  if (req.method === 'POST') req.body = { ...req.body, ownerId: Number(user) };

  const id = req.path.split('/')[3];
  if (id) {
    try {
      const task = JSON.parse(await fs.readFile(tasksFile, 'utf8')).find(t => String(t.id) === id);
      if (!task || owner(task) !== user) return res.status(404).json({ error: 'Task not found.' });
    } catch {
      return res.status(500).json({ error: 'Could not check this task.' });
    }
  }
  res.json = data => send(Array.isArray(data) ? data.filter(t => owner(t) === user) : data);
  next();
}
