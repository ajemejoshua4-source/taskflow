const realFetch = window.fetch.bind(window);

window.fetch = async (url, options = {}) => {
  if (!String(url).startsWith('/api/tasks')) return realFetch(url, options);
  if (options.method === 'DELETE' && !window.confirm('Delete this task? This cannot be undone.'))
    throw new Error('Delete cancelled.');
  const token = JSON.parse(localStorage.getItem('taskflow-session') || 'null')?.token;
  const response = await realFetch(url, { ...options, headers: { ...options.headers, Authorization: `Bearer ${token}` } });
  if (response.status === 401) {
    localStorage.removeItem('taskflow-session');
    window.location.reload();
  }
  return response;
};
