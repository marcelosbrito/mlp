export default function ChangelogPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:px-6">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-text-primary md:text-4xl">Changelog</h1>
      <p className="mb-10 text-base text-text-secondary">
        A chronological record of releases and changes to the AI SLA &amp; Margin Leakage Predictor portfolio application.
      </p>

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
