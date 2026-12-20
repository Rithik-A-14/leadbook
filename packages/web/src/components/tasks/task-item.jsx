import { PRIORITY_COLORS } from '../../lib/constants';

export default function TaskItem({ task, today, onToggle, onDelete }) {
  const isOverdue = !task.completed && task.due_date && task.due_date < today;
  const isToday = !task.completed && task.due_date === today;
  const priorityClass = PRIORITY_COLORS[task.priority] || 'bg-gray-100 text-gray-700';

  return (
    <div className="flex items-start gap-2 px-3 py-2 rounded-lg border border-transparent hover:bg-gray-50 transition group">
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task)}
        aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        className="mt-1 text-primary-600"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span
            className={`text-sm font-medium truncate ${task.completed ? 'line-through text-muted' : 'text-foreground'}`}
          >
            {task.title}
          </span>
          <span className={`text-xs px-1.5 py-0.5 rounded ${priorityClass}`}>
            {task.priority}
          </span>
        </div>
        <div className="text-xs text-muted flex gap-3">
          {task.due_date ? (
            <span className={`flex items-center gap-1 ${isOverdue ? 'text-rose-600 font-medium' : isToday ? 'text-amber-600 font-medium' : 'text-muted'}`}>
              {isOverdue ? '⚠' : ''}{task.due_date}
            </span>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        onClick={() => onDelete(task.id)}
        className="text-gray-400 hover:text-rose-600 transition"
        aria-label="Delete task"
      >
        ✕
      </button>
    </div>
  );
}
