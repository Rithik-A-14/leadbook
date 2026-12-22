import { useState } from 'react';
import { Plus, Sparkles, Wifi } from 'lucide-react';
import api from '../api/axios';
import { dashboardApi } from '../api/dashboard';
import { leadsApi } from '../api/leads';
import { useStaleWhileRevalidate } from '../hooks/useStaleWhileRevalidate';
import LeadForm from '../components/leads/LeadForm';
import {
  KPICard,
  PipelineChart,
  RevenueTrendChart,
  LeadsBySourceChart,
  TopDealsTable,
  RecentActivity,
} from '../components/dashboard';
import { formatCurrency } from '../lib/utils';
import { DashboardSkeleton, useDelayedLoading } from '../components/ui/Skeleton';

const DATE_RANGES = ['7d', '30d', '90d', 'All'];

export default function Dashboard() {
  const { data: stats, loading, error, revalidate } = useStaleWhileRevalidate(
    'dashboard:stats',
    () => dashboardApi.stats().then((res) => res.data)
  );
  const [range, setRange] = useState('30d');
  const [leadFormOpen, setLeadFormOpen] = useState(false);
  const [insights, setInsights] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState(null);

  const handleAnalyzePipeline = async () => {
    setInsightsLoading(true);
    setInsightsError(null);
    try {
      const res = await api.post('/ai/sales-insights');
      setInsights(res.data);
    } catch (err) {
      setInsightsError(
        err.response?.data?.error ||
          err.message ||
          'AI analysis unavailable. Check GEMINI_API_KEY in Settings.'
      );
    } finally {
      setInsightsLoading(false);
    }
  };

  const showSkeleton = useDelayedLoading(loading, 300);

  if (loading) {
    return showSkeleton ? <DashboardSkeleton /> : null;
  }

  if (error) {
    return (
      <div role="alert" className="w-full p-6 rounded-xl border border-rose-200 bg-rose-50">
        <h1 className="text-xl font-semibold text-rose-900 mb-2">Dashboard</h1>
        <p className="text-rose-800">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-3 min-h-[44px] px-3 text-sm text-[var(--accent)] hover:underline"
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

  const pipelineByStage = stats?.pipelineByStage ?? [];
  const totalStageValue = pipelineByStage.reduce(
    (sum, row) => sum + Number(row.total_value ?? row.value ?? 0),
    0
  );
  const displayPipelineValue = kpis.pipelineValue || totalStageValue;

  return (
    <div className="w-full pb-12 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Welcome back
          </h1>
          <p className="text-sm text-muted">
            Live overview computed from your PostgreSQL analytics endpoint.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex items-center rounded-full border border-border bg-surface p-1"
            role="group"
            aria-label="Date range"
          >
            {DATE_RANGES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                aria-pressed={range === r}
                className={`min-h-[34px] px-3 rounded-full text-xs font-medium transition ${
                  range === r
                    ? 'bg-surface-subtle text-foreground'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setLeadFormOpen(true)}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] transition"
          >
            <Plus size={16} aria-hidden="true" />
            Add New Lead
          </button>
        </div>
      </div>

      {/* Balanced 3-Column Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Left Column */}
        <div className="flex flex-col gap-4">
          {/* Pipeline Goal Card (sleek payment card style) */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#14171c] via-[#1c2026] to-[#451a03] text-[#f4f4f2] border border-amber-500/20 p-6 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-amber-300">
                Pipeline Goal
              </span>
              <Wifi size={18} className="rotate-90 text-amber-300" aria-hidden="true" />
            </div>
            <p className="mt-6 text-3xl font-semibold tracking-tight tabular-nums">
              {formatCurrency(displayPipelineValue)}
            </p>
            <div className="mt-6 flex items-center justify-between text-xs text-slate-300">
              <span className="font-mono tracking-widest">•••• •••• •••• 4021</span>
              <span className="tabular-nums">{kpis.totalDeals} deals</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <KPICard
              title="Total Leads"
              value={kpis.totalLeads}
              subtitle="All stages"
            />
            <KPICard
              title="Win Rate"
              value={`${kpis.conversionRate}%`}
              subtitle="Won / total"
            />
          </div>

          <KPICard
            title="Won Value"
            value={formatCurrency(kpis.wonValue)}
            subtitle="Closed-won deals"
          />

          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold text-foreground mb-1">
              Overdue Follow-ups
            </h2>
            <p
              className={`text-2xl font-bold tabular-nums ${
                kpis.overdueTasks > 0 ? 'text-rose-600' : 'text-foreground'
              }`}
            >
              {kpis.overdueTasks}
            </p>
            <a
              href="/tasks"
              className="mt-2 inline-block text-xs font-medium text-[var(--accent)] hover:underline"
            >
              Open follow-ups
            </a>
          </div>
        </div>

        {/* Middle Column */}
        <div className="flex flex-col gap-6">
          <PipelineChart data={pipelineByStage} />
          <RevenueTrendChart data={stats?.wonTrend ?? []} />
          <RecentActivity activities={stats?.recentActivity ?? []} />
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
          {/* AI Sales Insights (Gemini) */}
          <section className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[var(--accent)]" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-foreground">
                  AI Sales Insights
                </h2>
              </div>
              <button
                type="button"
                onClick={handleAnalyzePipeline}
                disabled={insightsLoading}
                className="min-h-[36px] px-3 rounded-lg border border-border bg-background text-xs font-medium text-foreground hover:bg-surface-subtle disabled:opacity-60 transition"
              >
                {insightsLoading ? 'Analyzing…' : 'Analyze Pipeline'}
              </button>
            </div>
            {insightsError && (
              <p role="alert" className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-3">
                {insightsError}
              </p>
            )}
            {!insights && !insightsError && (
              <p className="text-xs text-muted">
                Run a live Gemini analysis against your current pipeline to surface a health score, observations, and next actions.
              </p>
            )}
            {insights && (
              <div className="space-y-3 text-xs">
                {insights.healthScore != null && (
                  <p className="text-foreground font-medium tabular-nums">
                    Health score: {insights.healthScore}/100
                  </p>
                )}
                {Array.isArray(insights.observations) && insights.observations.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="font-semibold text-foreground">Observations</p>
                    <ul className="list-disc pl-4 space-y-1.5 text-muted">
                      {insights.observations.map((obs, i) => (
                        <li key={i}>
                          {typeof obs === 'string' ? (
                            obs
                          ) : (
                            <>
                              <span className="font-medium text-foreground">{obs.title}:</span>{' '}
                              {obs.description}
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {Array.isArray(insights.recommendations) && insights.recommendations.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="font-semibold text-foreground">Recommendations</p>
                    <ul className="list-disc pl-4 space-y-1.5 text-foreground">
                      {insights.recommendations.map((rec, i) => (
                        <li key={i}>
                          {typeof rec === 'string' ? (
                            rec
                          ) : (
                            <>
                              <span className="font-medium">{rec.title}:</span> {rec.action}
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>

          <LeadsBySourceChart data={stats?.leadsBySource ?? []} />
          <TopDealsTable deals={stats?.topDeals ?? []} />
        </div>
      </div>
      <LeadForm
        open={leadFormOpen}
        onClose={() => setLeadFormOpen(false)}
        onSave={async (data) => {
          await leadsApi.create(data);
          await revalidate();
        }}
      />
    </div>
  );
}
