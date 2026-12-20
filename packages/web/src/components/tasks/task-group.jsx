import TaskItem from './task-item.jsx';

export default function TaskGroup({ group, tasks: groupTasks, today, onToggle, onDelete }) {
  return (
    <div className="rounded-xl border border-border bg-background flex flex-col">
      <div className="border-b border-border px-3 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {group.icon === 'clock' ? <span className={group.color}>🕐</span> : <span className={group.color}>✅</span>}
          <span className={`font-semibold text-sm ${group.color}`}>{group.label}</span>
        </div>
        <span className="text-xs font-medium text-muted">{groupTasks.length}</span>
      </div>
      <div className="p-2 space-y-2 max-h-[500px] overflow-y-auto">
        {groupTasks.length === 0 ? (
          <div className="px-3 py-4 text-center text-xs text-muted">No tasks</div>
        ) : (
          groupTasks.map((task) => (
            <TaskItem key={task.id} task={task} today={today} onToggle={onToggle} onDelete={onDelete} />
          ))
        )}
      </div>
    </div>
  );
}
