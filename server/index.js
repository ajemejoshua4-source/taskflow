import express from 'express';
import cors from 'cors';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import security from './security.js';

const app = express();
const PORT = 3001;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataFile = path.join(__dirname, 'tasks.json');
const usersFile = path.join(__dirname, 'users.json');

app.use(cors());
app.use(express.json());
app.use(security);

async function readTasks() {
  const text = await fs.readFile(dataFile, 'utf8');
  return JSON.parse(text);
}

async function writeTasks(tasks) {
  await fs.writeFile(dataFile, JSON.stringify(tasks, null, 2));
}

app.post('/api/login', async (request, response) => {
  try {
    const users = JSON.parse(await fs.readFile(usersFile, 'utf8'));
    const email = String(request.body.email || '').trim().toLowerCase();
    const password = String(request.body.password || '');
    const user = users.find(item => item.email.toLowerCase() === email && item.password === password);

    if (!user) return response.status(401).json({ error: 'Incorrect email or password.' });

    const { password: _password, ...sessionUser } = user;
    response.json(sessionUser);
  } catch (error) {
    response.status(500).json({ error: 'Could not sign in.' });
  }
});

app.get('/api/tasks', async (request, response) => {
  try {
    const tasks = await readTasks();
    const ownerId = request.query.ownerId;
    response.json(ownerId ? tasks.filter(task => String(task.ownerId || task.userId) === String(ownerId)) : tasks);
  } catch (error) {
    response.status(500).json({ error: 'Could not load tasks.' });
  }
});

app.post('/api/tasks', async (request, response) => {
  try {
    const tasks = await readTasks();
    const task = {
      id: tasks.length ? Math.max(...tasks.map(item => Number(item.id) || 0)) + 1 : 1,
      ownerId: Number(request.body.ownerId) || 1,
      userId: Number(request.body.ownerId) || 1,
      title: request.body.title?.trim() || 'Untitled task',
      completed: Boolean(request.body.completed),
      stopped: Boolean(request.body.stopped),
      priority: request.body.priority || 'Medium',
      dueDate: request.body.dueDate || new Date().toISOString().slice(0, 10)
    };
    tasks.unshift(task);
    await writeTasks(tasks);
    response.status(201).json(task);
  } catch (error) {
    response.status(500).json({ error: 'Could not create task.' });
  }
});

app.put('/api/tasks/:id', async (request, response) => {
  try {
    const tasks = await readTasks();
    const id = String(request.params.id);
    const index = tasks.findIndex(task => String(task.id) === id);
    if (index === -1) return response.status(404).json({ error: 'Task not found.' });

    tasks[index] = { ...tasks[index], ...request.body, id: tasks[index].id };
    await writeTasks(tasks);
    response.json(tasks[index]);
  } catch (error) {
    response.status(500).json({ error: 'Could not update task.' });
  }
});

app.delete('/api/tasks/:id', async (request, response) => {
  try {
    const tasks = await readTasks();
    const id = String(request.params.id);
    const remaining = tasks.filter(task => String(task.id) !== id);
    if (remaining.length === tasks.length) return response.status(404).json({ error: 'Task not found.' });

    await writeTasks(remaining);
    response.status(204).send();
  } catch (error) {
    response.status(500).json({ error: 'Could not delete task.' });
  }
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`TaskFlow API running at http://127.0.0.1:${PORT}`);
});
