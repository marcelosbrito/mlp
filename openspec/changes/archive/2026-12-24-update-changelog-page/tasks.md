# Tasks

## 1. Add v0.2.2 Changelog Entry (AGENTS.md Overhaul)

- [x] 1.1 Add a new <section> block for **v0.2.2** dated December 24, 2026 with entries documenting: dual skill directory clarification (.opencode/skills/ vs .agents/skills/), OpenSpec config.yaml stale Vercel AI SDK warning, Playwright E2E hardcoded credentials note, ESLint flat config reference (eslint.config.mjs), and skills-lock.json correction. Verify the entry renders correctly at http://localhost:3000/changelog.

## 2. Update v0.2.1 Entry (RLS Fix Series)

- [x] 2.1 Add a second bullet to the existing v0.2.1 section noting the three RLS fix migrations (20261213_120000_fix_projects_rls.sql, 20261223_120000_fix_all_rls.sql, 20261223_130000_grant_all_rls.sql) that went beyond the initial grant-only fix. Verify the updated section renders correctly.

## 3. Add v0.2.3 Changelog Entry (New Pages & API Routes)

- [x] 3.1 Add a new <section> block for **v0.2.3** dated December 24, 2026 documenting: new app pages (operations, projects/[id] detail client, projects/[id]/edit, sla-clauses, contract upload section component), and all new API routes (/api/clauses/[id]/approve, /api/clauses/[id]/reject, /api/projects/[id]/clauses, /api/projects/[id]/contracts, /api/projects/[id]/extract, /api/projects/[id]/imports/hours, /api/projects/[id]/imports/tickets). Verify the entry renders correctly.

## 4. Verification

- [x] 4.1 Run `npm run build` and verify no TypeScript or Next.js build errors in app/changelog/page.tsx.
- [x] 4.2 Open http://localhost:3000/changelog and visually confirm all five version blocks (v0.1.0 x2, v0.2.0, v0.2.1 updated with RLS migrations, v0.2.2 AGENTS.md overhaul, v0.2.3 new pages/API routes) display with correct dates, formatting, and content.
