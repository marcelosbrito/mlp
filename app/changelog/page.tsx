export default function ChangelogPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:px-6">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-text-primary md:text-4xl">Changelog</h1>
      <p className="mb-10 text-base text-text-secondary">
        A chronological record of releases and changes to the AI SLA &amp; Margin Leakage Predictor portfolio application.
      </p>

      {/* v0.3.3 — Chart Colors & Visual Polish */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.3.3
          </span>
          <span className="text-sm font-normal text-text-secondary">December 26, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li><strong>Better chart colors in both Light and Night modes.</strong> The burn rate, gross margin, and ticket volume charts now use distinct, easy-to-distinguish colors so you can tell actual hours from planned targets, spot margin erosion at a glance, and see SLA breaches stand out clearly — no matter which theme you&apos;re using.</li>
          <li><strong>Cleaner hover highlights.</strong> When you hover over a chart bar or line, the tooltip background now matches your active theme with subtle borders and properly aligned numbers that don&apos;t jump around as you move your mouse.</li>
        </ul>
      </section>

      {/* v0.3.2 — Instruction Files & Changelog Overhaul */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.3.2
          </span>
          <span className="text-sm font-normal text-text-secondary">December 25, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li><strong>New instruction files for AI coding assistants.</strong> Added <code>opencode.json</code>, <code>CLAUDE.md</code>, and <code>.cursor/rules/</code> so that AI tools can quickly understand the project without reading every file from scratch.</li>
          <li><strong>Changelog page refreshed.</strong> Updated to reflect actual release dates and features based on archived change records — no placeholder entries or fabricated releases.</li>
        </ul>
      </section>

      {/* v0.3.1 — Edit Projects Now Works */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.3.1
          </span>
          <span className="text-sm font-normal text-text-secondary">December 24, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li><strong>You can now edit existing projects.</strong> The "Edit" button was broken — this fix adds the missing form and server handler, so you can update a project's budget, estimated hours, or hourly rate at any time. Changes show up immediately in your dashboard numbers.</li>
        </ul>
      </section>

      {/* v0.3.0 — Sidebar Navigation & Workspace Pages */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.3.0
          </span>
          <span className="text-sm font-normal text-text-secondary">December 17, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li><strong>New left sidebar navigation.</strong> A persistent menu on the left organizes your workspace into three sections: Overview, Operations, and Ingestion &amp; AI Intelligence. On mobile it collapses into a slide-out drawer.</li>
          <li><strong>Six new pages added:</strong> Contracts repository, SLA Clauses governance table, Operations hub (worklogs + support tickets), Data Imports page, AI Risk Insights, and the main Projects portfolio list — all accessible from the sidebar.</li>
          <li><strong>SLA clause approval workflow.</strong> You can now approve or reject AI-extracted contract clauses directly. Approved clauses feed into your risk calculations; rejected ones are excluded.</li>
        </ul>
      </section>

      {/* v0.2.2 — UI Polish & Supporting Pages */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.2.2
          </span>
          <span className="text-sm font-normal text-text-secondary">December 17, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li><strong>Sticky header with glass effect.</strong> The top navigation bar stays visible as you scroll, with a frosted-glass blur that appears once you start scrolling — your menu is always within reach.</li>
          <li><strong>Night Mode toggle.</strong> Switch between light and dark themes with one click. Your preference is saved automatically and remembered when you come back.</li>
          <li><strong>New supporting pages:</strong> Changelog, FAQ (common questions in plain language), and Privacy (how your data is handled). A minimal footer links to all three from every page.</li>
        </ul>
      </section>

      {/* v0.2.1 — Database Fix */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.2.1
          </span>
          <span className="text-sm font-normal text-text-secondary">December 15, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li><strong>Database access restored.</strong> Fixed a permission issue that prevented the app from reading or writing to project, contract, and SLA data. All tables now have proper access controls in place.</li>
        </ul>
      </section>

      {/* v0.2.0 — Dashboard & Financial Engine */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.2.0
          </span>
          <span className="text-sm font-normal text-text-secondary">December 10, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li><strong>Executive Dashboard.</strong> KPI cards for gross margin, monthly burn rate, and SLA penalty exposure with color-coded risk indicators (green / amber / red) and charts.</li>
          <li><strong>Deterministic Financial Engine.</strong> Automatic calculations for burn rate, projected costs, profit margins, and SLA penalties — no AI involved in the math.</li>
          <li><strong>Contract Upload &amp; AI Extraction.</strong> Upload a PDF contract (up to 10 MB) and the app extracts SLA clauses using free cloud AI models. Every extracted clause requires your manual approval before it affects risk scores.</li>
          <li><strong>Data Import.</strong> Import engineering hours and support tickets from CSV or JSON files, with per-row validation so one bad row doesn't break the whole import.</li>
          <li><strong>Demo Seed Data.</strong> Four realistic project scenarios loaded on first load. A "Reset Demo Data" button restores everything to its original state.</li>
        </ul>
      </section>

      {/* v0.1.0 — Initial Release */}
      <section className="mb-6">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold text-text-primary">
          <span className="inline-block rounded-md bg-[#e2e8f0] px-2 py-0.5 text-xs font-medium text-[#475569] dark:bg-[#1e293b] dark:text-[#94a3b8]">
            v0.1.0
          </span>
          <span className="text-sm font-normal text-text-secondary">December 7–9, 2026</span>
        </h2>

        <ul className="space-y-3 pl-4 text-[15px] leading-relaxed text-text-secondary">
          <li><strong>Project scaffolding.</strong> Initial commit with project structure, documentation, and AI routing gateway installed.</li>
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
