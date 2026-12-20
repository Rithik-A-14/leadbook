import BrandMark from '../components/ui/BrandMark.jsx';
import ThemeToggle from '../components/ui/ThemeToggle.jsx';

const SECTIONS = [
  {
    title: 'Data stored',
    body: 'Leadbook stores only the information you create or provide: your account details (email, display name, company, optional avatar URL, and hashed password if you use password sign-in) and your CRM records (contacts, leads, deals, notes, tasks, and saved email drafts).',
  },
  {
    title: 'How your data is isolated',
    body: 'Every database query for CRM records is parameterized and scoped to your authenticated user ID. Leadbook is built for individual use and does not share your records with other accounts.',
  },
  {
    title: 'Sessions and browser storage',
    body: 'When you sign in, Leadbook stores your session token in your browser localStorage so requests to the API can be authenticated. We do not use third-party advertising cookies, tracking pixels, or behavioral analytics.',
  },
  {
    title: 'Optional AI features',
    body: 'If the server administrator configures a Google Gemini API key (GEMINI_API_KEY), AI actions you explicitly trigger—such as lead summaries, email drafts, and pipeline insights—send the relevant record context to Google Gemini to generate a response. When no key is configured, no data is sent to Gemini.',
  },
  {
    title: 'Third-party sign-in',
    body: 'If you choose to sign in with Google, GitHub, or a magic link (when enabled on your deployment), Leadbook receives the basic identity information needed to create or match your account (such as email address, display name, and avatar URL).',
  },
  {
    title: 'Deleting your account and data',
    body: 'You can permanently delete your account at any time from Settings using the two-step Delete account button. Deleting your account removes your user record from the database and cascades deletion to your owned contacts, leads, deals, notes, tasks, and email drafts, then clears local browser storage.',
  },
  {
    title: 'Self-hosted deployments',
    body: 'If you run Leadbook on your own server or Docker stack, your data stays on your own infrastructure and PostgreSQL database. Contact the operator of your deployment for backup retention or legal inquiries.',
  },
];

export default function Privacy() {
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
          <nav className="flex items-center gap-2 sm:gap-3" aria-label="Privacy navigation">
            <a
              href="/welcome"
              className="hidden sm:inline-flex items-center min-h-[44px] px-2 text-sm text-muted hover:text-foreground transition-colors rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              Home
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

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-12 md:py-16">
        <article className="max-w-3xl">
          <p className="text-sm text-muted">Last updated: December 20, 2026</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-foreground">
            Privacy Policy
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Leadbook is a personal CRM ledger designed to keep your client records private, minimal, and under your control. This page explains what data the app handles and how you can remove it.
          </p>

          <div className="mt-10 space-y-6">
            {SECTIONS.map((section) => (
              <section
                key={section.title}
                className="rounded-2xl border border-border bg-surface p-6"
              >
                <h2 className="text-lg font-medium text-foreground">{section.title}</h2>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <a
              href="/welcome"
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-lg border border-border bg-surface text-foreground text-sm font-medium hover:bg-surface-subtle transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              Back to home
            </a>
            <a
              href="/login"
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              Sign in
            </a>
          </div>
        </article>
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <BrandMark label="Leadbook" size={20} className="text-sm" />
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
            <a href="/welcome" className="min-h-[44px] inline-flex items-center px-1 hover:text-foreground transition-colors">
              Home
            </a>
            <a href="/" className="min-h-[44px] inline-flex items-center px-1 hover:text-foreground transition-colors">
              Dashboard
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
