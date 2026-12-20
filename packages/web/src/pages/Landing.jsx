import BrandMark from '../components/ui/BrandMark.jsx';

const SAMPLE_STAGES = [
  {
    name: 'New',
    total: '$18,500',
    deals: [
      { company: 'Northwind Freight', owner: 'Inbound form', value: '$12,000' },
      { company: 'Halcyon Bakery', owner: 'Referral', value: '$6,500' },
    ],
  },
  {
    name: 'Contacted',
    total: '$24,000',
    deals: [
      { company: 'Redwood Logistics', owner: 'Follow-up Thu', value: '$24,000' },
    ],
  },
  {
    name: 'Proposal',
    total: '$31,200',
    deals: [
      { company: 'Harbor Dental Group', owner: 'Quote sent', value: '$19,200' },
      { company: 'Crestline Solar', owner: 'Review call', value: '$12,000' },
    ],
  },
];

const CAPABILITIES = [
  {
    title: 'Leads, contacts, and tenant isolation',
    detail:
      'Filter, sort, and export leads as CSV. Every backend query is parameterized and scoped to the signed-in user id, with cross-tenant access returning 404.',
    note: 'Verified with 73 multi-tenant backend tests',
  },
  {
    title: 'Deal pipeline with saved order',
    detail:
      'Move deals across stages by drag and drop. Stage order persists in PostgreSQL in a single transaction, and column totals update in aligned tabular numerals.',
    note: 'New, Contacted, Proposal, Negotiation, Won, Lost',
  },
  {
    title: 'Tasks, notes, and email drafts',
    detail:
      'Group follow-ups into Overdue, Pending, In Progress, and Completed. Checkboxes update optimistically and roll back if the request fails. Generate lead summaries and email drafts with Gemini when configured.',
    note: 'Optimistic toggles and linked notes',
  },
];

const FACTS = [
  { label: 'Backend', value: 'Node.js, Express, PostgreSQL' },
  { label: 'Frontend', value: 'React 19, Vite, Tailwind CSS' },
  { label: 'Tests', value: '105 server, 20 web passing' },
  { label: 'Keyboard', value: 'Cmd/Ctrl+K command menu' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-foreground flex flex-col">
      <header className="sticky top-0 z-20 border-b border-border bg-[#f8fafc]/95 backdrop-blur safe-top">
        <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 h-16 flex items-center justify-between safe-x">
          <a
            href="/welcome"
            className="focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-md"
          >
            <BrandMark label="Relay" size={26} className="text-base" />
          </a>
          <nav className="flex items-center gap-2 sm:gap-4" aria-label="Landing navigation">
            <a
              href="#capabilities"
              className="hidden sm:inline-flex items-center min-h-[44px] px-2 text-sm text-slate-600 hover:text-foreground transition-colors rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              Capabilities
            </a>
            <a
              href="#stack"
              className="hidden sm:inline-flex items-center min-h-[44px] px-2 text-sm text-slate-600 hover:text-foreground transition-colors rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              Stack
            </a>
            <a
              href="/login"
              className="inline-flex items-center min-h-[44px] px-4 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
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
                Track every lead, deal, and follow-up in one quiet workspace.
              </h1>
              <p className="mt-6 text-base leading-relaxed text-slate-600 max-w-lg">
                Relay gives small sales teams a fast, private pipeline backed by PostgreSQL. No bloated menus, no fake dashboards, and every record stays scoped to its owner.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="/login"
                  className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                >
                  Open workspace
                </a>
                <a
                  href="/"
                  className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-lg border border-border bg-white text-foreground text-sm font-medium hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  View dashboard
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                aria-label="Sample pipeline view"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50/70">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-foreground">Pipeline</span>
                    <span className="text-xs text-slate-500">Sample workspace data</span>
                  </div>
                  <span className="text-xs font-medium text-primary-700 tabular-nums">
                    $73,700 open
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                  {SAMPLE_STAGES.map((stage) => (
                    <div key={stage.name} className="p-4">
                      <div className="flex items-baseline justify-between mb-3">
                        <span className="text-sm font-medium text-foreground">{stage.name}</span>
                        <span className="text-xs text-slate-500 tabular-nums">{stage.total}</span>
                      </div>
                      <div className="space-y-2">
                        {stage.deals.map((deal) => (
                          <div
                            key={deal.company}
                            className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3"
                          >
                            <div className="text-sm font-medium text-foreground">
                              {deal.company}
                            </div>
                            <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500">
                              <span>{deal.owner}</span>
                              <span className="font-medium text-slate-700 tabular-nums">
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
          className="border-t border-slate-200 bg-white py-16 md:py-24"
        >
          <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground">
              Built around the work you do every day
            </h2>
            <p className="mt-3 text-base text-slate-600 max-w-2xl">
              Every module in Relay maps directly to an implemented Express API and PostgreSQL migration.
            </p>
            <div className="mt-12 divide-y divide-slate-200 border-t border-b border-slate-200">
              {CAPABILITIES.map((item) => (
                <div
                  key={item.title}
                  className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
                >
                  <div className="md:col-span-4">
                    <h3 className="text-lg font-medium text-foreground">{item.title}</h3>
                  </div>
                  <div className="md:col-span-6">
                    <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                      {item.detail}
                    </p>
                  </div>
                  <div className="md:col-span-2 md:text-right">
                    <span className="inline-block rounded-md border border-slate-200 bg-[#f8fafc] px-2 py-1 text-xs text-slate-600">
                      {item.note}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="stack" className="border-t border-slate-200 py-16 md:py-24">
          <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
              Technical facts
            </h2>
            <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {FACTS.map((fact) => (
                <div key={fact.label} className="border-t border-slate-300 pt-4">
                  <dt className="text-sm text-slate-500">{fact.label}</dt>
                  <dd className="mt-1 text-sm font-medium text-foreground tabular-nums">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <BrandMark label="Relay" size={20} className="text-sm" />
          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
            <a href="/" className="hover:text-foreground transition-colors">
              Dashboard
            </a>
            <a href="/leads" className="hover:text-foreground transition-colors">
              Leads
            </a>
            <a href="/deals" className="hover:text-foreground transition-colors">
              Pipeline
            </a>
            <a href="/login" className="hover:text-foreground transition-colors">
              Sign in
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
