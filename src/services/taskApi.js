// All TaskFlow task requests use the local REST API.
const API_URL = '/api/tasks';

// GET: ask the API for a small list of example tasks.
export async function getTasks() {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error('Could not load tasks. Please try again.');
  return response.json();
}

// POST: send a new task to the API.
export async function createTask(task) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task)
  });
  if (!response.ok) throw new Error('Could not create the task.');
  return response.json();
}

// PUT: update an existing task.
export async function updateTask(id, task) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task)
  });
  if (!response.ok) throw new Error('Could not update the task.');
  return response.json();
}

// DELETE: ask the API to delete the task with this ID.
export async function removeTask(id) {
  const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Could not delete the task.');
  return true;
}
