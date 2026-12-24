import { formatLocalDate } from './lib/dates.js';
import { toCsvCell } from './lib/csv.js';

function download(tasks) {
  const rows = [['Title', 'Priority', 'Due date', 'Completed'], ...tasks.map(t => [t.title, t.priority, t.dueDate, t.completed ? 'Yes' : 'No'])];
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([rows.map(r => r.map(toCsvCell).join(',')).join('\n')], { type: 'text/csv' }));
  link.href = url;
  link.download = 'taskflow-tasks.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function TaskTools({ tasks }) {
  const today = formatLocalDate(new Date());
  const open = tasks.filter(t => !t.completed && !t.stopped).sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
  const groups = [['Overdue', open.filter(t => t.dueDate < today)], ['Due today', open.filter(t => t.dueDate === today)], ['Next up', open.filter(t => t.dueDate > today).slice(0, 3)]];
  return <div className="surface-card page-card" style={{ padding: 20, marginBottom: 16 }}>
    {groups.map(([name, list]) => <p key={name}><strong>{name} ({list.length})</strong>{list.length > 0 && ': ' + list.map(t => `${t.title} (${t.dueDate})`).join(', ')}</p>)}
    <button className="button button-purple" onClick={() => download(tasks)}>Download tasks (CSV)</button>
  </div>;
}
