import { useState, useEffect, useOptimistic, startTransition } from 'react';
import { Plus } from 'lucide-react';
import { tasksApi } from '../api/tasks';
import TaskGroup from '../components/tasks/task-group.jsx';
import TaskProgressBar from '../components/tasks/task-progress-bar.jsx';
import { TasksSkeleton, useDelayedLoading } from '../components/ui/Skeleton';
import { useUndoToast } from '../hooks/useUndoToast';

const STATUS_GROUPS = [
  { id: 'overdue', label: 'Overdue', icon: 'clock', color: 'text-rose-600' },
  { id: 'today', label: 'Due Today', icon: 'clock', color: 'text-amber-700 dark:text-amber-400' },
  { id: 'upcoming', label: 'Upcoming', icon: 'clock', color: 'text-foreground' },
  { id: 'completed', label: 'Completed', icon: 'check-circle', color: 'text-emerald-600' },
];

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [optimisticTasks, applyOptimisticToggle] = useOptimistic(
    tasks,
    (state, { id, completed }) =>
      state.map((t) => (t.id === id ? { ...t, completed } : t))
  );
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { scheduleUndo } = useUndoToast();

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

  const visibleTasks = optimisticTasks.filter((t) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'completed') return t.completed;
    return !t.completed && t.status === statusFilter;
  });

  const overdue = visibleTasks.filter((t) => !t.completed && t.due_date && t.due_date < today);
  const dueToday = visibleTasks.filter((t) => !t.completed && t.due_date && t.due_date === today);
  const upcoming = visibleTasks.filter((t) => !t.completed && (!t.due_date || t.due_date > today));
  const completed = visibleTasks.filter((t) => t.completed);

  const handleToggle = (task) => {
    const nextCompleted = !task.completed;
    setError(null);
    startTransition(async () => {
      applyOptimisticToggle({ id: task.id, completed: nextCompleted });
      try {
        await tasksApi.update(task.id, { completed: nextCompleted });
        await load();
      } catch (err) {
        setError(err.message || 'Failed to update task.');
      }
    });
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

  const handleDelete = (id) => {
    const previous = tasks;
    const target = tasks.find((t) => t.id === id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    scheduleUndo({
      message: `Deleted ${target?.title || 'task'}`,
      onUndo: () => setTasks(previous),
      onCommit: async () => {
        await tasksApi.remove(id);
        await load();
      },
    });
  };

  const showSkeleton = useDelayedLoading(loading, 300);

  if (loading) {
    return showSkeleton ? <TasksSkeleton /> : null;
  }

  if (error) {
    return (
      <div role="alert" className="max-w-5xl mx-auto p-6 rounded-xl border border-rose-200 bg-rose-50">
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
    <div className="w-full pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Follow-up Tasks</h1>
          <p className="text-muted">Track tasks with due dates, overdue detection, and completion progress.</p>
        </div>
        <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <input
            type="text"
            aria-label="New task title"
            placeholder="New task title…"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="min-h-[44px] px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 flex-1 min-w-0"
          />
          <input
            type="date"
            aria-label="Task due date"
            value={newDueDate}
            onChange={(e) => setNewDueDate(e.target.value)}
            className="min-h-[44px] px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            type="submit"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 shrink-0 px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] transition"
          >
            <Plus size={16} /> Add
          </button>
        </form>
      </div>

      {/* 4 Top KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Total</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">{stats?.total ?? tasks.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Pending</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">
            {tasks.filter((t) => !t.completed).length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Overdue</p>
          <p className="mt-1 text-2xl font-semibold text-rose-600 tabular-nums">
            {stats?.overdue_count ?? overdue.length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium text-muted">Completed</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {stats?.completed_count ?? completed.length}
          </p>
        </div>
      </div>

      <div className="mb-6 rounded-xl border border-border bg-surface p-4">
        <div className="flex justify-between mb-2">
          <span className="text-sm font-semibold text-foreground">Completion Progress</span>
          <span className="text-sm font-medium text-[var(--accent)] tabular-nums">
            {stats?.completed_count ?? stats?.completed ?? completed.length} of {stats?.total ?? tasks.length} done ({progress}%)
          </span>
        </div>
        <TaskProgressBar progress={progress} />
        <div className="flex flex-wrap justify-between gap-2 text-xs text-muted mt-2">
          <span>
            {stats?.overdue_count ?? stats?.overdue ?? overdue.length} overdue · {stats?.today_count ?? stats?.dueToday ?? dueToday.length} due today
          </span>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 mb-5" role="tablist" aria-label="Filter follow-ups by status">
        {[
          { id: 'all', label: 'All' },
          { id: 'pending', label: 'Pending' },
          { id: 'in_progress', label: 'In Progress' },
          { id: 'completed', label: 'Completed' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={statusFilter === tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-medium transition ${
              statusFilter === tab.id
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'border border-border bg-surface text-muted hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {STATUS_GROUPS.map((group) => {
          const groupTasks =
            group.id === 'overdue' ? overdue :
            group.id === 'today' ? dueToday :
            group.id === 'upcoming' ? upcoming :
            completed;
          return (
            <TaskGroup key={group.id} group={group} tasks={groupTasks} today={today} onToggle={handleToggle} onDelete={handleDelete} />
          );
        })}
      </div>
    </div>
  );
}
