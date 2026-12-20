import { formatDate } from '../../lib/utils';

const TYPE_LABELS = {
  lead: 'New Lead',
  deal: 'Deal Updated',
  task: 'Task Due',
};

export default function RecentActivity({ activities }) {
  if (!activities || activities.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-foreground mb-4">Recent Activity</h3>
        <p className="text-xs text-muted">No recent activity.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-foreground mb-4">Recent Activity</h3>
      <div className="space-y-3">
        {activities.map((activity) => (
          <div
            key={`${activity.type}-${activity.id}-${activity.created_at}`}
            className="flex items-start gap-3"
          >
            <div className="flex-shrink-0 h-2 w-2 rounded-full bg-primary-600 mt-1.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground">
                {TYPE_LABELS[activity.type] || activity.type}:{' '}
                <span className="font-medium">{activity.title}</span>
              </p>
              <p className="text-xs text-muted">
                {formatDate(activity.created_at)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
