import { useState, useEffect } from 'react';
import { Plus, Loader2, Clock, CheckCircle } from 'lucide-react';
import { tasksApi } from '../api/tasks';

const STATUS_GROUPS = [
  { id: 'overdue', label: 'Overdue', icon: 'clock', color: 'text-rose-600' },
  { id: 'pending', label: 'Pending', icon: 'clock', color: 'text-amber-600' },
  { id: 'in_progress', label: 'In Progress', icon: 'clock', color: 'text-blue-600' },
  { id: 'completed', label: 'Completed', icon: 'check-circle', color: 'text-emerald-600' },
];

const PRIORITY_COLORS = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-rose-100 text-rose-700',
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDueDate, setNewDueDate] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [tasksRes, statsRes] = await Promise.all([
        tasksApi.list(),
        tasksApi.stats(),
      ]);
      setTasks(tasksRes.data.tasks || tasksRes.data);
      setStats(statsRes.data);
    } catch (err) {
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  const overdue = tasks.filter((t) => !t.completed && t.due_date && t.due_date < today);
  const pending = tasks.filter((t) => !t.completed && t.due_date && t.due_date > today);
  const completed = tasks.filter((t) => t.completed);

  const handleToggle = async (task) => {
    try {
      await tasksApi.update(task.id, { completed: !task.completed });
      await load();
    } catch (err) {
      setError(err.message || 'Failed to update task.');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      await tasksApi.create({
        title: newTitle.trim(),
        due_date: newDueDate || null,
        status: 'pending',
        priority: 'medium',
      });
      setNewTitle('');
      setNewDueDate('');
      await load();
    } catch (err) {
      setError(err.message || 'Failed to create task.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksApi.remove(id);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-10 flex flex-col items-center justify-center gap-3 text-muted">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span>Loading tasks…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto p-6 rounded-xl border border-rose-200 bg-rose-50">
        <p className="text-rose-800">{error}</p>
        <button
          type="button"
          onClick={load}
          className="mt-3 text-sm text-primary-600 hover:text-primary-800 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  const progress = stats?.progress ?? 0;

  return (
    <div className="max-w-5xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Follow-up Tasks</h1>
          <p className="text-muted">Track tasks with due dates, overdue detection, and completion progress.</p>
        </div>
        <form onSubmit={handleCreate} className="flex gap-2">
          <input
            type="text"
            placeholder="New task title…"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 flex-1"
          />
          <input
            type="date"
            value={newDueDate}
            onChange={(e) => setNewDueDate(e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition"
          >
            <Plus size={16} className="mr-2" /> Add
          </button>
        </form>
      </div>

      {/* Progress bar */}
      <div className="mb-6 rounded-xl border border-border bg-background p-4">
        <div className="flex justify-between mb-2">
          <span className="text-sm font-semibold text-foreground">Completion Progress</span>
          <span className="text-sm font-medium text-primary-600">{progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted mt-2">
          <span>{stats?.completed_count ?? 0} / {stats?.total ?? 0} completed</span>
          <span>
            {stats?.overdue_count ?? 0} overdue · {stats?.today_count ?? 0} due today
          </span>
        </div>
      </div>

      {/* Task groups */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {STATUS_GROUPS.map((group) => {
          const groupTasks =
            group.id === 'overdue' ? overdue :
            group.id === 'pending' ? pending :
            group.id === 'in_progress' ? pending.filter((t) => t.status === 'in_progress') :
            completed;
          return (
            <TaskGroup
              key={group.id}
              group={group}
              tasks={groupTasks}
              today={today}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          );
        })}
      </div>
    </div>
  );
}

function TaskGroup({ group, tasks: groupTasks, today, onToggle, onDelete }) {
  return (
    <div className="rounded-xl border border-border bg-background flex flex-col">
      <div className="border-b border-border px-3 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {group.icon === 'clock' ? <Clock size={14} className={group.color} /> : <CheckCircle size={14} className={group.color} />}
          <span className={`font-semibold text-sm ${group.color}`}>{group.label}</span>
        </div>
        <span className="text-xs font-medium text-muted">{groupTasks.length}</span>
      </div>
      <div className="p-2 space-y-2 max-h-[500px] overflow-y-auto">
        {groupTasks.length === 0 ? (
          <div className="px-3 py-4 text-center text-xs text-muted">No tasks</div>
        ) : (
          groupTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              today={today}
              onToggle={onToggle}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}

function TaskItem({ task, today, onToggle, onDelete }) {
  const isOverdue = !task.completed && task.due_date && task.due_date < today;
  const isToday = !task.completed && task.due_date === today;
  const priorityClass = PRIORITY_COLORS[task.priority] || 'bg-gray-100 text-gray-700';

  return (
    <div className="flex items-start gap-2 px-3 py-2 rounded-lg border border-transparent hover:bg-gray-50 transition group">
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task)}
        className="mt-1 text-primary-600"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span
            className={`text-sm font-medium truncate ${
              task.completed ? 'line-through text-muted' : 'text-foreground'
            }`}
          >
            {task.title}
          </span>
          <span className={`text-xs px-1.5 py-0.5 rounded ${priorityClass}`}>
            {task.priority}
          </span>
        </div>
        <div className="text-xs text-muted flex gap-3">
          {task.due_date ? (
            <span className={`flex items-center gap-1 ${
              isOverdue ? 'text-rose-600 font-medium' : isToday ? 'text-amber-600 font-medium' : 'text-muted'
            }`}>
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
