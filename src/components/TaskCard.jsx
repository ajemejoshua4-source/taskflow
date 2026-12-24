import { Check, Circle, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function TaskCard({ task, onToggle, onDelete }) {
  return (
    <motion.article
      className={`task-card ${task.completed ? 'is-complete' : ''}`}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 18 }}
      transition={{ duration: 0.2 }}
    >
      <button className="check-button" onClick={() => onToggle(task.id)} aria-label="Toggle task completion">
        {task.completed ? <Check size={17} /> : <Circle size={18} />}
      </button>
      <div className="task-copy">
        <p>{task.title}</p>
        <span>{task.completed ? 'Completed' : 'In progress'}</span>
      </div>
      <button className="icon-button delete-button" onClick={() => onDelete(task.id)} aria-label="Delete task">
        <Trash2 size={17} />
      </button>
    </motion.article>
  );
}
