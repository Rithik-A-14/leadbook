import { useState, useEffect } from 'react';
import { dashboardApi } from '../api/dashboard';
import {
  KPICard,
  PipelineChart,
  RevenueTrendChart,
  LeadsBySourceChart,
  TopDealsTable,
  RecentActivity,
} from '../components/dashboard';
import { formatCurrency } from '../lib/utils';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    dashboardApi
      .stats()
      .then((res) => {
        setStats(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load dashboard.');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div role="status" className="max-w-5xl mx-auto py-10 flex flex-col items-center justify-center gap-3 text-muted">
        <div className="w-6 h-6 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        <span>Loading dashboard…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="max-w-5xl mx-auto p-6 rounded-xl border border-rose-200 bg-rose-50">
        <p className="text-rose-800">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-3 text-sm text-primary-600 hover:text-primary-800 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  const kpis = stats?.kpis ?? {
    totalLeads: 0,
    totalDeals: 0,
    wonValue: 0,
    pipelineValue: 0,
    conversionRate: 0,
    overdueTasks: 0,
  };

  return (
    <div className="max-w-5xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted">
            Your sales performance at a glance.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <KPICard
          title="Total Leads"
          value={kpis.totalLeads}
          subtitle="Across all stages"
        />
        <KPICard
          title="Total Deals"
          value={kpis.totalDeals}
          subtitle="Open + won + lost"
        />
        <KPICard
          title="Won Value"
          value={formatCurrency(kpis.wonValue)}
          subtitle="Closed-won deals"
        />
        <KPICard
          title="Pipeline Value"
          value={formatCurrency(kpis.pipelineValue)}
          subtitle="New → Qualified → Proposal"
        />
        <KPICard
          title="Conversion Rate"
          value={`${kpis.conversionRate}%`}
          subtitle="Won / total deals"
        />
        <KPICard
          title="Overdue Tasks"
          value={kpis.overdueTasks}
          subtitle="Due today or earlier"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column: Pipeline + Revenue */}
        <div className="flex flex-col gap-6">
          <PipelineChart data={stats?.pipelineByStage ?? []} />
          <RevenueTrendChart data={stats?.wonTrend ?? []} />
        </div>

        {/* Right column: Leads by Source + Top Deals + Activity */}
        <div className="flex flex-col gap-6">
          <LeadsBySourceChart data={stats?.leadsBySource ?? []} />
          <TopDealsTable deals={stats?.topDeals ?? []} />
          <RecentActivity activities={stats?.recentActivity ?? []} />
        </div>
      </div>
    </div>
  );
}
