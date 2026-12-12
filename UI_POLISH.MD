# MTP (AI SLA & Margin Leakage Predictor) — UI Polish: Sticky Header, Footer and Supporting Pages

I want to make the final UI/UX polish pass on the **AI SLA & Margin Leakage Predictor (MTP)** application before returning to the main SDD/product development workflow.

This task has three parts:

1.  Improve the header behavior (Sticky Header with `MTP` brand mark on the left and Night Mode toggle on the right).
2.  Add a minimal, executive footer.
3.  Create the supporting pages linked from the footer: Changelog, FAQ, and Privacy.

The goal is to make the project feel like a complete, polished portfolio application without introducing unnecessary complexity.

Do not modify the core financial engine, deterministic calculations, CSV/PDF ingestion, database schema, authentication, demo seed logic, or OmniRoute free-tier runtime routing architecture.

* * *

# 1\. Sticky Header with Scroll Transparency & Night Mode

Make the existing site header sticky/fixed at the top of the viewport.

Desired behavior:

### At the top of the page

The header should have its normal, clean executive appearance.

### After scrolling down

The header should remain visible while becoming slightly transparent/translucent.

Use an elegant glass-like effect rather than simply reducing opacity.

For example, the visual behavior should combine:

-   semi-transparent background;
-   `backdrop-filter: blur(...)`;
-   subtle border;
-   subtle shadow;
-   smooth transition.

The exact values should be chosen based on an executive, restrained neutral palette (cool slate/zinc tones — do NOT reuse bright/vibrant colors from external visual references).

The header must remain high-contrast and easy to read over scrolling tables, KPI cards, and charts.

Use a small transition when switching between the top and scrolled states.

### Left Brand Mark (`MTP`) & Right Night Mode Toggle

-   **Left:** Display **`MTP`** as the primary brand mark/wordmark linking to `/` (with optional subtle subtitle such as `SLA & Margin Predictor` on wider screens).
-   **Right:** Include navigation links (`Changelog`, `FAQ`, `Privacy`) and a **Night Mode** toggle button (`dark` / `light` theme switch) using `Material Symbols Outlined` (`dark_mode` / `light_mode`).

Example conceptual behavior:

````
Top:

┌──────────────────────────────────────────────────────────────┐
│ MTP                        Changelog  FAQ  Privacy  [Night]  │
└──────────────────────────────────────────────────────────────┘

Scrolled:

┌──────────────────────────────────────────────────────────────┐
│ MTP                        Changelog  FAQ  Privacy  [Night]  │
│              translucent / blurred background                │
└──────────────────────────────────────────────────────────────┘

Implementation guidance:

- use a small client-side scroll state and theme state only where necessary;
- persist Night Mode preference in `localStorage` and sync with `document.documentElement.classList` (`dark`) cleanly without layout jumping or flash;
- avoid adding external UI/theme libraries;
- preserve the existing header structure and functionality;
- ensure it works correctly on desktop, tablet, and mobile.

# 2. Typography & Iconography (`TASA Orbiter` + `Material Symbols Outlined`)

Keep **TASA Orbiter** as the primary application font across headings, navigation, cards, tables, buttons, and supporting pages.

Add **Material Symbols Outlined** via Google Fonts stylesheet in the root layout (`src/app/layout.tsx`):

```html
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
/>
````

Use `Material Symbols Outlined` cleanly for UI controls (such as the Night Mode toggle and FAQ expand/collapse indicators) without installing a new icon library.

# 3\. Color Direction — Executive Neutral Palette

Do NOT copy colors from external reference documents.

Apply a discreet, executive-grade neutral color palette suitable for an Operations & Delivery Director dashboard:

-   **Light Mode:** Cool alabaster/slate background (`#f8fafc`), crisp white elevated cards (`#ffffff`), subtle hairline borders (`#e2e8f0`), deep slate primary text (`#0f172a`), and muted slate secondary text (`#475569`).
-   **Night Mode:** Deep obsidian-slate canvas (`#090d16` / `#0f172a`), elevated slate cards (`#111827`), subtle borders (`#1e293b`), soft off-white primary text (`#f1f5f9`), and muted slate secondary text (`#94a3b8`).
-   Reserve semantic status colors (emerald, amber, rose) strictly for risk indicators and SLA/margin status badges.

# 4\. Minimal Footer

Add a minimal footer inspired by modern software product aesthetics.

The footer should feel restrained and executive rather than a large traditional website footer.

Suggested structure:

```
────────────────────────────────────────────────────────

MTP

Changelog   FAQ   Privacy

Created by Marcelo Brito

GitHub   X   LinkedIn

────────────────────────────────────────────────────────
```

Keep the layout clean and restrained.

Do not add:

-   newsletter forms;
-   large navigation menus;
-   unnecessary marketing descriptions;
-   social-media feeds;
-   excessive legal text.

The footer should remain visually lightweight.

# 5\. Footer Links

Create the following navigation links:

Changelog  
FAQ  
Privacy  
The links must use internal Next.js routes:

-   `/changelog`
-   `/faq`
-   `/privacy`  
    Use Next.js `<Link>` appropriately. Do not use external URLs for these three pages.

# 6\. Creator Attribution

Add:

**Created by Marcelo Brito**  
`"Marcelo Brito"` should link to the creator's X profile:

[https://x.com/\_marcelo\_brito](https://x.com/_marcelo_brito)  
Open the external profile in a new tab (`target="_blank" rel="noopener noreferrer"`).

Keep this attribution subtle so it does not dominate the footer.

# 7\. Social Links

Add three social/project links using clean, recognizable icons (inline SVG or existing icon setup — do not install a new icon library):

### GitHub

Repository / Profile:

[https://github.com/marcelosbrito](https://github.com/marcelosbrito)

### X

Profile:

[https://x.com/\_marcelo\_brito](https://x.com/_marcelo_brito)

### LinkedIn

Profile:

[https://www.linkedin.com/in/marcelosbrito/](https://www.linkedin.com/in/marcelosbrito/)  
Each icon link must:

-   have an accessible `aria-label` (`"GitHub"`, `"X"`, `"LinkedIn"`);
-   have a visible hover and focus state;
-   open external destinations with `target="_blank" rel="noopener noreferrer"`;
-   remain visually minimal.

# 8\. Changelog Page (`/changelog`)

Create:

`/changelog`  
The page should present the actual evolution of **MTP (AI SLA & Margin Leakage Predictor)** as a simple chronological release history:

-   page title;
-   short introductory description;
-   releases ordered newest first;
-   version/date;
-   release description;
-   grouped changes/improvements where appropriate.

## Important: Generate Changelog from Project Evidence

Before writing changelog entries, inspect the repository itself:

-   OpenSpec files (`openspec/specs/`, `openspec/changes/`, `openspec/archive/`);
-   `README.md` and `AGENTS.md`;
-   git commit history.

Use actual project milestones as the source of truth. Do not fabricate releases, dates, or unimplemented features.

If the project only has its initial release milestone, present a single accurate initial release entry (e.g., `v0.1.0 — Initial Release`) covering verified capabilities such as the deterministic financial engine, CSV/PDF ingestion, OmniRoute free-tier AI extraction with human-in-the-loop review, executive dashboard, and synthetic CX demo dataset.

Convert milestones into concise, human-readable release notes rather than raw Git commit dumps.

# 9\. FAQ Page (`/faq`)

Create:

`/faq`  
Use an accessible collapsible/accordion question structure built with semantic `<button>` elements (`aria-expanded`, `aria-controls`) and `Material Symbols Outlined` (`expand_more`).

The page should address real questions about **MTP** based strictly on the current implementation:

1.  **What is MTP (AI SLA & Margin Leakage Predictor)?** — Explain its purpose for Operations and Delivery Directors at Contact Center / CX systems integrators.
2.  **How are gross margins, burn rate, and SLA risks calculated?** — Explain that all financial formulas and risk thresholds are computed deterministically in TypeScript/SQL, never by an LLM.
3.  **What role does AI play in the platform?** — Explain semantic extraction of SLA penalty clauses from PDF contracts, scope creep classification in operational tickets, and executive mitigation recommendations.
4.  **Why do AI-extracted SLA clauses require manual approval?** — Explain human-in-the-loop governance (`pending_review` state with PDF page references) so unverified extractions never alter active risk calculations.
5.  **How does AI routing work without paid API costs?** — Explain that runtime AI requests route exclusively through OmniRoute using approved free-tier cloud providers with automatic fallback and graceful degradation if quotas are exhausted.
6.  **Can I test the platform without uploading private client contracts?** — Explain the built-in synthetic CX project dataset and one-click demo reset option.

Do not invent FAQ answers for features that do not exist.

# 10\. Privacy Page (`/privacy`)

Create:

`/privacy`  
Create a clear, honest privacy page reflecting what the application actually processes:

-   inspect the current codebase (Supabase storage/database, uploaded PDFs, CSV operational imports, OmniRoute server-side requests, and `localStorage` theme preference);
-   explain clearly how demonstration data, uploaded files, and AI requests are handled;
-   explicitly advise users not to upload confidential production client contracts or sensitive personal data in a public portfolio demonstration environment;
-   do not fabricate analytics, tracking, or third-party integrations that do not exist in the repository.

# 11\. Page Design

The three supporting pages (`/changelog`, `/faq`, `/privacy`) must share a cohesive visual language:

-   **TASA Orbiter** primary typography;
-   `Material Symbols Outlined` iconography;
-   restrained executive neutral palette (supporting both Light and Night modes);
-   consistent max-width container, spacing, headings, and borders;
-   consistent header and footer.

# 12\. Navigation and Layout

All pages must share the same global layout structure:

Sticky Header (MTP + Nav + Night Mode)  
↓  
Page Content  
↓  
Minimal Footer (MTP + Links + Creator Attribution + Social Icons)  
Do not duplicate header or footer markup across individual pages; manage them centrally in `src/app/layout.tsx`.

# 13\. Accessibility

Ensure:

-   full keyboard navigation;
-   visible focus states;
-   accessible `aria-label` attributes on the Night Mode button and social links;
-   semantic `<button>` elements with `aria-expanded` for the FAQ accordion (never clickable `<div>` elements);
-   semantic heading hierarchy (`h1` → `h2` → `h3`);
-   strong text contrast in both Light Mode and Night Mode.

# 14\. Responsive Design

-   **Desktop:** Centered container, balanced whitespace, horizontal header/footer alignment, comfortable reading width on `/changelog`, `/faq`, and `/privacy`.
-   **Mobile:** Footer stacks cleanly, social links remain easily tappable, FAQ accordion and changelog entries wrap without horizontal overflow, and the sticky header remains compact and usable.

# 15\. Scope Restrictions

This is strictly a UI/UX polish task.

Do NOT:

-   modify the deterministic financial engine;
-   modify CSV/JSON or `unpdf` parsing logic;
-   modify OmniRoute provider routing or fallback logic;
-   modify Supabase schemas or authentication logic;
-   install new icon, CSS, or carousel libraries;
-   introduce bright/non-executive reference colors;
-   rewrite unrelated components or architecture.

Only make changes necessary for:

1.  `Material Symbols Outlined` font link in root layout.
2.  Sticky/translucent header with `MTP` brand mark and Night Mode toggle.
3.  Minimal executive footer with internal links, creator attribution, and social icons.
4.  `/changelog`, `/faq`, and `/privacy` supporting pages.
5.  Executive neutral color tokens for Light and Night modes.

# Definition of Done

The task is complete when:

-   Header remains sticky at the top while scrolling and transitions smoothly to a translucent blurred state.
-   Header displays `MTP` on the left and a working Night Mode toggle on the right.
-   `Material Symbols Outlined` stylesheet is loaded and used cleanly for UI icons.
-   Executive neutral color palette is applied across Light and Night modes (no reference colors copied).
-   Minimal footer is rendered globally with `MTP`, `Changelog`, `FAQ`, `Privacy`, `Created by Marcelo Brito` (`https://x.com/_marcelo_brito`), and GitHub, X, and LinkedIn links.
-   `/changelog` exists and reflects real, verified project milestones.
-   `/faq` exists with an accessible semantic button accordion.
-   `/privacy` exists and accurately describes how the application handles data.
-   `TASA Orbiter` remains consistently applied across the application.
-   Desktop and mobile layouts work with zero horizontal overflow.
-   No unnecessary dependencies were added and no core domain/AI functionality was altered.
-   TypeScript, lint, and build checks pass.