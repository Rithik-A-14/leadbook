import BrandMark from '../components/ui/BrandMark.jsx';
import ThemeToggle from '../components/ui/ThemeToggle.jsx';

const SAMPLE_STAGES = [
  {
    name: 'New inquiry',
    total: '$8,400',
    deals: [
      { company: 'Studio Mercer', owner: 'Referral', value: '$5,200' },
      { company: 'Alder Coffee Co.', owner: 'Website form', value: '$3,200' },
    ],
  },
  {
    name: 'In conversation',
    total: '$14,000',
    deals: [
      { company: 'Brightleaf Architecture', owner: 'Call Thu', value: '$14,000' },
    ],
  },
  {
    name: 'Proposal sent',
    total: '$19,500',
    deals: [
      { company: 'Kestrel Design Lab', owner: 'Scope v2', value: '$11,500' },
      { company: 'Harbor Books', owner: 'Follow-up Mon', value: '$8,000' },
    ],
  },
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
    title: 'Notes, follow-ups, and email drafts',
    detail:
      'Group tasks into Overdue, Pending, In Progress, and Completed. Checkboxes update optimistically and roll back on error. Draft follow-up emails and lead summaries with Gemini when configured.',
    note: 'Optimistic toggles',
  },
];

const FACTS = [
  { label: 'Built for', value: 'Solo consultants and freelancers' },
  { label: 'Stack', value: 'React 19, Express, PostgreSQL' },
  { label: 'Verification', value: '105 server and 20 web tests passing' },
  { label: 'Shortcuts', value: 'Cmd/Ctrl+K command menu' },
];

export default function Landing() {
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
        <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 pt-16 pb-16 md:pt-24 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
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
                  Open your ledger
                </a>
                <a
                  href="/"
                  className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-lg border border-border bg-surface text-foreground text-sm font-medium hover:bg-surface-subtle transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  View dashboard
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                className="rounded-2xl border border-border bg-surface overflow-hidden"
                aria-label="Sample client pipeline"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface-subtle">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-foreground">Pipeline</span>
                    <span className="text-xs text-muted">Sample ledger entries</span>
                  </div>
                  <span className="text-xs font-medium text-[var(--accent)] tabular-nums">
                    $41,900 open
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border">
                  {SAMPLE_STAGES.map((stage) => (
                    <div key={stage.name} className="p-4">
                      <div className="flex items-baseline justify-between mb-3">
                        <span className="text-sm font-medium text-foreground">{stage.name}</span>
                        <span className="text-xs text-muted tabular-nums">{stage.total}</span>
                      </div>
                      <div className="space-y-2">
                        {stage.deals.map((deal) => (
                          <div
                            key={deal.company}
                            className="rounded-lg border border-border bg-background p-3"
                          >
                            <div className="text-sm font-medium text-foreground">
                              {deal.company}
                            </div>
                            <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted">
                              <span>{deal.owner}</span>
                              <span className="font-medium text-foreground tabular-nums">
                                {deal.value}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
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
