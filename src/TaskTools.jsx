const day = date => date.toLocaleDateString('en-CA'); // YYYY-MM-DD, local time

export const projectTitles = [
  'Prepare the project presentation',
  'Review the TaskFlow wireframes',
  'Finish the task list page',
  'Test the calendar on mobile',
  'Write the project report',
  'Check task status updates',
  'Update the team page',
  'Review dashboard colours',
  'Fix the settings page',
  'Prepare lecturer demo notes',
  'Check navigation links',
  'Submit the final prototype'
];

function download(tasks) {
  const cell = value => `"${String(value ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const rows = [['Title', 'Priority', 'Due date', 'Completed'], ...tasks.map(t => [t.title, t.priority, t.dueDate, t.completed ? 'Yes' : 'No'])];
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([rows.map(r => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
  link.download = 'taskflow-tasks.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function TaskTools({ tasks }) {
  const today = day(new Date());
  const open = tasks.filter(t => !t.completed && !t.stopped).sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
  const groups = [['Overdue', open.filter(t => t.dueDate < today)], ['Due today', open.filter(t => t.dueDate === today)], ['Next up', open.filter(t => t.dueDate > today).slice(0, 3)]];
  return <div className="surface-card page-card" style={{ padding: 20, marginBottom: 16 }}>
    {groups.map(([name, list]) => <p key={name}><strong>{name} ({list.length})</strong>{list.length > 0 && ': ' + list.map(t => `${t.title} (${t.dueDate})`).join(', ')}</p>)}
    <button className="button button-purple" onClick={() => download(tasks)}>Download tasks (CSV)</button>
  </div>;
}
