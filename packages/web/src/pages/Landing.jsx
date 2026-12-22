import { useState } from 'react';
import { ArrowRight, Check, Sparkles, Wifi } from 'lucide-react';
import BrandMark from '../components/ui/BrandMark.jsx';
import ThemeToggle from '../components/ui/ThemeToggle.jsx';

const INITIAL_DEALS = [
  { id: 'd1', company: 'Studio Mercer', source: 'Referral', value: 5200, stage: 'new' },
  { id: 'd2', company: 'Alder Coffee Co.', source: 'Website', value: 3200, stage: 'new' },
  { id: 'd3', company: 'Brightleaf Arch', source: 'LinkedIn', value: 14000, stage: 'qualified' },
  { id: 'd4', company: 'Kestrel Design', source: 'Referral', value: 11500, stage: 'proposal' },
  { id: 'd5', company: 'Harbor Books', source: 'Email', value: 8000, stage: 'proposal' },
];

const STAGE_ORDER = [
  { id: 'new', label: 'New inquiry' },
  { id: 'qualified', label: 'In conversation' },
  { id: 'proposal', label: 'Proposal sent' },
];

const INITIAL_TASKS = [
  { id: 't1', title: 'Send revised scope to Kestrel Design', due: 'Today', done: false },
  { id: 't2', title: 'Follow up with Brightleaf Arch', due: 'Tomorrow', done: false },
  { id: 't3', title: 'Share onboarding link with Studio Mercer', due: 'Thu', done: true },
  { id: 't4', title: 'Review Harbor Books retainer notes', due: 'Fri', done: false },
];

const STAGE_BARS = [
  { label: 'Proposal', amount: '₹66,900', pct: 100 },
  { label: 'Won', amount: '₹63,400', pct: 95 },
  { label: 'Qualified', amount: '₹57,500', pct: 86 },
  { label: 'New', amount: '₹22,200', pct: 33 },
];

const CAPABILITIES = [
  {
    title: 'Client records kept private',
    detail:
      'Filter, sort, and export leads as CSV. Every API query is parameterized and scoped to your user id, so cross-tenant requests return 404.',
    note: '73 multi-tenant tests',
  },
  {
    title: 'A pipeline that remembers order',
    detail:
      'Drag client opportunities across stages. Stage order persists in PostgreSQL in a single transaction, and column totals stay aligned with tabular numerals.',
    note: 'Saved drag-and-drop',
  },
  {
    title: 'Notes, follow-ups, and Gemini drafts',
    detail:
      'Group tasks into Overdue, Due Today, Upcoming, and Completed. Checkboxes update optimistically and roll back on error. Draft follow-up emails and pipeline insights with Gemini.',
    note: 'Optimistic toggles',
  },
];

const FACTS = [
  { label: 'Built for', value: 'Solo consultants and freelancers' },
  { label: 'Stack', value: 'React 19, Express, PostgreSQL' },
  { label: 'Verification', value: '120 server and 21 web tests passing' },
  { label: 'Shortcuts', value: 'Cmd/Ctrl+K command menu' },
];

export default function Landing() {
  const [previewTab, setPreviewTab] = useState('dashboard');
  const [deals, setDeals] = useState(INITIAL_DEALS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [showSampleInsight, setShowSampleInsight] = useState(false);

  const moveDeal = (id) => {
    setDeals((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const idx = STAGE_ORDER.findIndex((s) => s.id === d.stage);
        const nextStage = STAGE_ORDER[(idx + 1) % STAGE_ORDER.length].id;
        return { ...d, stage: nextStage };
      })
    );
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const totalOpen = deals.reduce((sum, d) => sum + d.value, 0);
  const completedCount = tasks.filter((t) => t.done).length;
  const progressPct = Math.round((completedCount / tasks.length) * 100);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 h-16 flex items-center justify-between">
          <a
            href="/welcome"
            className="focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-md"
          >
            <BrandMark label="Leadbook" size={26} className="text-base" />
          </a>
          <nav className="flex items-center gap-2 sm:gap-3" aria-label="Landing navigation">
            <a
              href="#capabilities"
              className="hidden sm:inline-flex items-center min-h-[44px] px-2 text-sm text-muted hover:text-foreground transition-colors rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              Capabilities
            </a>
            <a
              href="#facts"
              className="hidden sm:inline-flex items-center min-h-[44px] px-2 text-sm text-muted hover:text-foreground transition-colors rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              Details
            </a>
            <ThemeToggle />
            <a
              href="/login"
              className="inline-flex items-center min-h-[44px] px-4 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background"
            >
              Sign in
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 pt-14 pb-16 md:pt-20 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 lg:pt-4">
              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-medium tracking-[-0.03em] leading-[1.06] text-foreground">
                Every client, conversation, and follow-up in one personal ledger.
              </h1>
              <p className="mt-6 text-base leading-relaxed text-muted max-w-lg">
                Leadbook is built for solo consultants and freelancers who want a calm, private place to track inquiries, proposals, and next steps without agency bloat.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="/login"
                  className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background"
                >
                  Try live demo
                </a>
                <a
                  href="#capabilities"
                  className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-lg border border-border bg-surface text-foreground text-sm font-medium hover:bg-surface-subtle transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  Explore features
                </a>
              </div>
              <p className="mt-4 text-xs text-muted">
                Demo account included on the sign-in screen with 24 pre-loaded client records.
              </p>
            </div>

            {/* Interactive Workspace Preview */}
            <div className="lg:col-span-7">
              <div
                className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm"
                aria-label="Interactive Leadbook preview"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-border bg-surface-subtle">
                  <div className="flex items-center gap-1" role="tablist" aria-label="Preview views">
                    {[
                      { id: 'dashboard', label: 'Dashboard' },
                      { id: 'pipeline', label: 'Pipeline' },
                      { id: 'tasks', label: 'Follow-ups' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={previewTab === tab.id}
                        onClick={() => setPreviewTab(tab.id)}
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition ${
                          previewTab === tab.id
                            ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                            : 'text-muted hover:text-foreground hover:bg-background'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-muted tabular-nums">
                    Interactive sample · ₹{totalOpen.toLocaleString('en-IN')} open
                  </span>
                </div>

                {previewTab === 'dashboard' && (
                  <div className="p-5 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="rounded-xl bg-gradient-to-br from-[#14171c] via-[#1c2026] to-[#451a03] text-[#f4f4f2] border border-amber-500/20 p-4">
                        <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-amber-300">
                          <span>Pipeline Goal</span>
                          <Wifi size={14} className="rotate-90" aria-hidden="true" />
                        </div>
                        <p className="mt-3 text-2xl font-semibold tabular-nums">₹2,21,400</p>
                        <p className="mt-2 text-xs text-slate-300 tabular-nums">24 active deals</p>
                      </div>
                      <div className="rounded-xl border border-border bg-background p-4">
                        <p className="text-xs text-muted">Closed Won</p>
                        <p className="mt-2 text-2xl font-semibold text-foreground tabular-nums">₹63,400</p>
                        <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">21% win rate</p>
                      </div>
                      <div className="rounded-xl border border-border bg-background p-4">
                        <p className="text-xs text-muted">AI Copilot</p>
                        <p className="mt-2 text-sm font-medium text-foreground">Gemini pipeline brief</p>
                        <button
                          type="button"
                          onClick={() => setShowSampleInsight((v) => !v)}
                          className="mt-2 min-h-[32px] inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-foreground hover:bg-surface-subtle transition"
                        >
                          <Sparkles size={12} className="text-[var(--accent)]" aria-hidden="true" />
                          {showSampleInsight ? 'Hide insight' : 'Analyze sample'}
                        </button>
                      </div>
                    </div>

                    {showSampleInsight && (
                      <div role="status" className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs space-y-1">
                        <p className="font-medium text-foreground tabular-nums">
                          Sample health score: 78/100
                        </p>
                        <p className="text-muted">
                          ₹66,900 sits in Proposal across 5 deals. Follow up on Beacon Dental (₹19,200) and Crestline Solar (₹18,000) first.
                        </p>
                      </div>
                    )}

                    <div className="rounded-xl border border-border bg-background p-4 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">Pipeline by Stage</span>
                        <span className="text-muted tabular-nums">Demo snapshot</span>
                      </div>
                      {STAGE_BARS.map((bar) => (
                        <div key={bar.label} className="grid grid-cols-12 items-center gap-3 text-xs">
                          <span className="col-span-3 text-muted">{bar.label}</span>
                          <div className="col-span-6 h-2 rounded-full bg-surface-subtle overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[var(--accent)]"
                              style={{ width: `${bar.pct}%` }}
                            />
                          </div>
                          <span className="col-span-3 text-right font-medium text-foreground tabular-nums">
                            {bar.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {previewTab === 'pipeline' && (
                  <div className="p-4">
                    <p className="text-xs text-muted mb-3">
                      Click the arrow on any deal card to move it to the next stage.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {STAGE_ORDER.map((stage) => {
                        const stageDeals = deals.filter((d) => d.stage === stage.id);
                        const stageTotal = stageDeals.reduce((sum, d) => sum + d.value, 0);
                        return (
                          <div key={stage.id} className="rounded-xl border border-border bg-background p-3">
                            <div className="flex items-baseline justify-between mb-3">
                              <span className="text-xs font-semibold text-foreground">{stage.label}</span>
                              <span className="text-xs text-muted tabular-nums">
                                ₹{stageTotal.toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div className="space-y-2">
                              {stageDeals.length === 0 ? (
                                <p className="text-xs text-muted py-4 text-center">No deals</p>
                              ) : (
                                stageDeals.map((deal) => (
                                  <div
                                    key={deal.id}
                                    className="rounded-lg border border-border bg-surface p-2.5 flex items-center justify-between gap-2"
                                  >
                                    <div className="min-w-0">
                                      <div className="text-xs font-medium text-foreground truncate">
                                        {deal.company}
                                      </div>
                                      <div className="text-[11px] text-muted tabular-nums">
                                        {deal.source} · ₹{deal.value.toLocaleString('en-IN')}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => moveDeal(deal.id)}
                                      aria-label={`Move ${deal.company} to next stage`}
                                      title="Move to next stage"
                                      className="min-h-[32px] min-w-[32px] shrink-0 inline-flex items-center justify-center rounded-md border border-border text-muted hover:text-foreground hover:bg-surface-subtle transition"
                                    >
                                      <ArrowRight size={14} aria-hidden="true" />
                                    </button>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {previewTab === 'tasks' && (
                  <div className="p-5 space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">Follow-up progress</span>
                        <span className="text-[var(--accent)] font-medium tabular-nums">
                          {completedCount} of {tasks.length} done ({progressPct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent)] transition-all duration-200"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                    <ul className="divide-y divide-border rounded-xl border border-border bg-background">
                      {tasks.map((task) => (
                        <li key={task.id}>
                          <button
                            type="button"
                            onClick={() => toggleTask(task.id)}
                            className="w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-surface-subtle transition"
                          >
                            <span className="flex items-center gap-3 min-w-0">
                              <span
                                className={`h-4 w-4 shrink-0 rounded border flex items-center justify-center ${
                                  task.done
                                    ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-contrast)]'
                                    : 'border-border bg-surface'
                                }`}
                              >
                                {task.done && <Check size={12} aria-hidden="true" />}
                              </span>
                              <span
                                className={`text-xs sm:text-sm truncate ${
                                  task.done ? 'line-through text-muted' : 'text-foreground'
                                }`}
                              >
                                {task.title}
                              </span>
                            </span>
                            <span className="text-xs text-muted shrink-0 tabular-nums">{task.due}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section
          id="capabilities"
          className="border-t border-border bg-surface py-16 md:py-24"
        >
          <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground">
              Built for one-person client work
            </h2>
            <p className="mt-3 text-base text-muted max-w-2xl">
              No seat-management screens or bloated team menus. Just the core tools to stay on top of every inquiry and follow-up.
            </p>
            <div className="mt-12 divide-y divide-border border-t border-b border-border">
              {CAPABILITIES.map((item) => (
                <div
                  key={item.title}
                  className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
                >
                  <div className="md:col-span-4">
                    <h3 className="text-lg font-medium text-foreground">{item.title}</h3>
                  </div>
                  <div className="md:col-span-6">
                    <p className="text-sm sm:text-base leading-relaxed text-muted">
                      {item.detail}
                    </p>
                  </div>
                  <div className="md:col-span-2 md:text-right">
                    <span className="inline-block rounded-md border border-border bg-background px-2.5 py-1 text-xs text-muted">
                      {item.note}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="facts" className="border-t border-border py-16 md:py-24">
          <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
              Technical details
            </h2>
            <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {FACTS.map((fact) => (
                <div key={fact.label} className="border-t border-border pt-4">
                  <dt className="text-sm text-muted">{fact.label}</dt>
                  <dd className="mt-1 text-sm font-medium text-foreground tabular-nums">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <BrandMark label="Leadbook" size={20} className="text-sm" />
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
            <a href="/" className="min-h-[44px] inline-flex items-center px-1 hover:text-foreground transition-colors">
              Dashboard
            </a>
            <a href="/leads" className="min-h-[44px] inline-flex items-center px-1 hover:text-foreground transition-colors">
              Leads
            </a>
            <a href="/deals" className="min-h-[44px] inline-flex items-center px-1 hover:text-foreground transition-colors">
              Pipeline
            </a>
            <a href="/privacy" className="min-h-[44px] inline-flex items-center px-1 hover:text-foreground transition-colors">
              Privacy
            </a>
            <a href="/login" className="min-h-[44px] inline-flex items-center px-1 hover:text-foreground transition-colors">
              Sign in
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
