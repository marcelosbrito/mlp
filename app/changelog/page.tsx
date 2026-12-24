export default function ChangelogPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:px-6">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-text-primary md:text-4xl">Changelog</h1>
      <p className="mb-10 text-base text-text-secondary">
        A chronological record of releases and changes to the AI SLA &amp; Margin Leakage Predictor portfolio application.
      </p>

      {/* v0.2.3 — New Pages, Project Detail View & API Routes */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.2.3
          </span>
          <span className="text-sm font-normal text-text-secondary">December 24, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li><strong>New app pages:</strong> Operations page (`/operations`), SLA Clauses page (`/sla-clauses`), Project Detail view with client component (`/projects/[id]`), and Edit Project page (`/projects/[id]/edit`).</li>
          <li><strong>New API routes:</strong> Clause approval/rejection (`/api/clauses/[id]/approve`, `/api/clauses/[id]/reject`), project-scoped clauses and contracts (`/api/projects/[id]/clauses`, `/api/projects/[id]/contracts`), contract extraction (`/api/projects/[id]/extract`), and data imports for hours and tickets (`/api/projects/[id]/imports/hours`, `/api/projects/[id]/imports/tickets`).</li>
          <li><strong>New components:</strong> Contract upload section component for project detail pages.</li>
        </ul>
      </section>

      {/* v0.2.2 — AGENTS.md Overhaul */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.2.2
          </span>
          <span className="text-sm font-normal text-text-secondary">December 24, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li><strong>AGENTS.md overhaul:</strong> Clarified dual skill directory structure (`.opencode/skills/` for OpenSpec lifecycle operations, `.agents/skills/` for domain skills like `cx-domain-finance` and `data-ingestion`). Added note about ESLint flat config (`eslint.config.mjs`) replacing the legacy format.</li>
          <li><strong>OpenSpec config.yaml warning:</strong> Documented that line 44 references Vercel AI SDK but the package is not installed — the app uses a hand-rolled gateway only. Agents should trust code over this stale config line.</li>
          <li><strong>Playwright E2E credentials note:</strong> Added clarification that `playwright.config.ts` contains hardcoded Supabase credentials for its webServer, so no `.env` is needed to run E2E tests.</li>
          <li><strong>skills-lock.json correction:</strong> Fixed stale reference from `skills-lock.yaml` to the actual filename `skills-lock.json`.</li>
        </ul>
      </section>

      {/* v0.2.1 — Database Access Fix */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.2.1
          </span>
          <span className="text-sm font-normal text-text-secondary">December 15, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li><strong>Database access restored for all public-schema tables.</strong> Added explicit <code>GRANT SELECT, INSERT, UPDATE, DELETE</code> to <code>anon</code> and <code>authenticated</code> roles on every table (<code>projects</code>, <code>contracts</code>, <code>sla_clauses</code>, <code>engineering_hours</code>, <code>tickets</code>, <code>imports</code>). Also ensured Row Level Security is enabled on any table that didn't already have it. Fixes "permission denied for table projects" (PostgreSQL error 42501) and identical errors on all other tables when accessing the Supabase REST API.</li>
          <li><strong>All dependencies updated to latest versions:</strong> TypeScript 7, Vitest 5, OmniRoute 3.8, unpdf 3, Next.js 16.5.2, Tailwind CSS 4.3.5, and 14 other packages bumped (see CHANGELOG.md for full list).</li>
          <li><strong>Row Level Security fix migrations:</strong> Applied three RLS fix migrations beyond the initial grant-only approach — `20261213_120000_fix_projects_rls.sql` (projects table), `20261223_120000_fix_all_rls.sql` (all tables), and `20261223_130000_grant_all_rls.sql` (comprehensive role grants).</li>
        </ul>
      </section>

      {/* v0.2.0 — UI Polish */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.2.0
          </span>
          <span className="text-sm font-normal text-text-secondary">December 10, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li>Sticky header with scroll-triggered glass effect (backdrop blur + semi-transparent background).</li>
          <li>Night Mode toggle with FOUC-free initialization via inline script and localStorage persistence.</li>
          <li>Executive neutral color palette — CSS custom properties for light and dark themes, semantic status tokens (emerald / amber / rose).</li>
          <li>Global footer component with internal navigation links and social icon attribution.</li>
          <li>New supporting pages: Changelog, FAQ, and Privacy.</li>
        </ul>
      </section>

      {/* v0.1.0 — Initial Release */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.1.0
          </span>
          <span className="text-sm font-normal text-text-secondary">December 7–9, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li><strong>Executive Dashboard:</strong> KPI cards for gross margin, monthly burn rate, and SLA penalty exposure with deterministic risk indicators (low / medium / high) and Recharts visualizations.</li>
          <li><strong>Deterministic Financial Engine:</strong> Pure TypeScript/SQL computations for burn rate, EAC, gross margin projections, and SLA penalty exposure — no LLM involvement in financial math.</li>
          <li><strong>Contract Upload &amp; AI Extraction:</strong> PDF contract upload (up to 10 MB) with OmniRoute-powered SLA clause extraction via free-tier cloud models. Human-in-the-loop governance: extracted clauses start as pending_review and require explicit approval before affecting risk scores.</li>
          <li><strong>Data Import:</strong> CSV/JSON ingestion for engineering hours and operational tickets, with per-row validation and error reporting without aborting the full import.</li>
          <li><strong>Demo Seed Data:</strong> Four realistic CX integrator scenarios (Healthy Project, Hidden Scope Creep, Senior Hour Margin Erosion, Critical SLA Exposure) seeded on first load. Reset Demo Data button restores initial state.</li>
          <li><strong>OmniRoute Free-Tier Gateway:</strong> Automatic failover across Google Gemini (primary), Groq (fallback 1), and OpenRouter (fallback 2). Graceful degradation when all free providers are exhausted — zero paid model dependencies.</li>
          <li><strong>Testing Suite:</strong> Vitest unit tests for financial engine, data import parsers, and AI gateway resilience. Playwright E2E tests for dashboard and project flows.</li>
        </ul>
      </section>

      {/* v0.1.0 — Architecture Foundation */}
      <section className="mb-6">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.1.0
          </span>
          <span className="text-sm font-normal text-text-secondary">December 7, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li>Initial commit: project scaffolding with OpenSpec living specs, ADR documentation, and AGENTS.md guardrails.</li>
          <li>OmniRoute AI gateway v3.7.9 installed and configured as the runtime AI routing layer.</li>
        </ul>
      </section>

      <div className="mt-12 border-t pt-6 text-sm text-text-secondary">
        <p>
          This changelog is derived from OpenSpec living specs, Git commit history, and project documentation. No fabricated releases or unimplemented features are listed.
        </p>
      </div>
    </div>
  );
}
