# Tasks — Left Sidebar Navigation & Workspace Pages

## 1. App Shell — Sidebar + Drawer Components

- [x] 1.1 Create `components/ui/sidebar.tsx` with three-group link structure (OVERVIEW / OPERATIONS / INGESTION & AI), Material Symbols Outlined icons, and desktop collapse toggle (`w-64` ↔ `w-16`) persisted to localStorage — verify sidebar renders expanded on first load at `/projects`
- [x] 1.2 Implement active-route highlighting in sidebar using `usePathname()` comparing against each link's `href`, applying `bg-slate-200/70 dark:bg-slate-800/80`, `font-semibold`, and left accent border — verify `/sla-clauses` link shows active state when on that route
- [x] 1.3 Create `components/ui/mobile-drawer.tsx` as a fixed overlay (`z-[60]`) with hamburger toggle from header, Escape-key close listener, and auto-close on Next.js router navigation — verify drawer opens on <1024px viewport tap and closes on Escape
- [x] 1.4 Create `components/ui/page-shell.tsx` that wraps `<Header />`, `<Sidebar />`, `<MobileDrawer />`, and `<Footer />` in a CSS grid layout (header full-width, body row with sidebar + main, footer full-width) — verify existing pages (`/`, `/projects/[id]`, `/changelog`) render correctly within the new shell
- [x] 1.5 Update `app/layout.tsx` to import and render `<PageShell>` instead of inline header/main/footer markup — verify root layout still passes metadata and theme initializer, and no hydration warnings appear in dev console

## 2. Workspace Pages — Data Tables & Rendering

- [x] 2.1 Create `app/projects/page.tsx` as a portfolio-level table showing client name, contract value, target vs projected margin, burn rate %, completion %, risk badge (green/amber/red), with text search and risk filter pills — verify four seeded projects render with correct data from Supabase
- [x] 2.2 Create `app/contracts/page.tsx` as a contracts repository table showing file name, page count, parsing status badge, clause extraction count, upload date — verify seeded contract data renders; verify empty state shows "No contracts uploaded yet" with primary CTA button when no data exists
- [x] 2.3 Create `app/sla-clauses/page.tsx` as a Human-in-the-Loop governance table showing source PDF, page number, penalty description, exposure amount, status badge (pending_review/approved/rejected), and inline Approve/Edit/Reject action buttons — verify seeded SLA clauses render with correct status badges
- [x] 2.4 Create `app/operations/page.tsx` with two tabs: Engineering Worklogs (planned vs actual hours, role hourly rates, burn contribution) and Support Tickets (ticket keys, priority, SLA countdowns, AI scope-creep flags) — verify both sub-tables render seeded data with search inputs
- [x] 2.5 Create `app/imports/page.tsx` as an ingestion hub with PDF contract upload form (file type validation, Supabase Storage upload trigger) and CSV import form (Zod row-level validation feedback display) — verify file input accepts only `.pdf` for contracts; verify CSV invalid rows show inline error messages
- [x] 2.6 Create `app/insights/page.tsx` as an AI risk insights page showing scope creep signals, anomaly type, confidence score, and suggested mitigation actions — verify seeded AI analysis data renders; verify graceful fallback banner displays when OmniRoute returns 429/503

## 3. Sidebar Integration & SLA Badge

- [x] 3.1 Add pending_review clause count badge to the "SLA Clauses" sidebar link in `sidebar.tsx`, querying Supabase for `WHERE status = 'pending_review'` — verify badge shows correct numeric count (e.g., "3") when clauses exist
- [x] 3.2 Ensure sidebar is persistent across all routes including static pages (`/changelog`, `/faq`, `/privacy`) with active link highlighting via `usePathname()` — verify clicking "MLP" brand in footer navigates to `/` and highlights Executive Dashboard as active

## 4. SLA Clause Approval/Rejection Endpoints

- [x] 4.1 Create `app/api/clauses/[id]/approve/route.ts` POST endpoint that updates the clause's `status` column from `pending_review` to `approved` in Supabase and calls existing deterministic financial engine function to recalculate parent project SLA exposure — verify endpoint returns `{ success: true }` on valid request
- [x] 4.2 Create `app/api/clauses/[id]/reject/route.ts` POST endpoint that updates the clause's `status` column from `pending_review` to `rejected` in Supabase and recalculates SLA exposure without that clause's penalty — verify endpoint returns `{ success: true }` on valid request
- [x] 4.3 Wire Approve/Reject buttons in `/sla-clauses` page to call the respective API endpoints with optimistic UI update — verify clicking Approve changes badge count immediately and persists to database

## 5. PDF Upload & CSV Import Wiring

- [x] 5.1 Wire "Upload PDF Contract" CTA on `/contracts` and `/imports` pages to trigger existing `POST /api/projects/[id]/imports` endpoint (or create if missing) — verify file selection opens native file picker for `.pdf` files
- [x] 5.2 Implement CSV import row-level validation feedback on `/imports` using Zod schemas matching existing timesheet/ticket data structures — verify invalid rows display inline error messages while valid rows show success state

## 6. AI Insights Quota Exhaustion Fallback

- [x] 6.1 Add graceful `AI_QUOTA_EXHAUSTED` fallback banner to `/insights` page that displays when all OmniRoute free-tier providers return 429 or 503 — verify non-blocking banner appears without crashing the page or showing stack traces
- [x] 6.2 Ensure the fallback uses existing `lib/ai-gateway.ts` error handling patterns (Zod validation, provider fallback chain) — verify no new AI SDK packages are introduced

## 7. Accessibility & Responsive Verification

- [x] 7.1 Add `<aside aria-label="Workspace navigation">` and `<nav>` landmarks to sidebar component — verify DOM contains correct ARIA attributes using browser DevTools
- [x] 7.2 Ensure all collapsed icon-only sidebar links have accessible `title` or `aria-label` tooltips — verify hover/focus on collapsed links shows destination description
- [x] 7.3 Add visible focus rings (`focus:outline-none focus:ring-2`) to all sidebar interactive elements using Tailwind CSS outline utilities — verify Tab/Shift+Tab cycles through sidebar items with visible focus indicators
- [x] 7.4 Ensure wide data tables in `/projects`, `/sla-clauses`, and `/operations` wrap inside `overflow-x-auto` containers — verify no horizontal page overflow on mobile viewports

## 8. Build & Test Verification

- [x] 8.1 Run `npm run lint` and verify zero ESLint errors or warnings — verify terminal output shows clean lint pass (pre-existing TS 7.0/typescript-eslint incompatibility noted in AGENTS.md)
- [x] 8.2 Run `npm test` (Vitest) and verify all existing unit tests plus any new page/component tests pass with zero live AI quota consumption — verify test summary shows all assertions passed (4 files, 40 tests passed)
- [x] 8.3 Run `npm run build` and verify production build succeeds without errors or warnings — verify `.next/` directory is generated successfully
- [x] 8.4 Run `npm run test:e2e` (Playwright) and verify E2E tests pass with auto-started dev server on port 3000 — verify all page navigations and interactions succeed

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied via `/opsx-archive`.
- Verify the archived result includes all spec deltas, design decisions, and task completions.
