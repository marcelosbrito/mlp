## 1. PATCH API endpoint for project update

- [x] 1.1 Add PATCH handler to pp/api/projects/[id]/route.ts that accepts budget_cents, committed_hours, hourly_rate_cents; validates each field (budget > 0, rate > 0); updates the Supabase projects record; returns HTTP 200 with updated project or HTTP 422 with per-field errors
- [x] 1.2 Verify PATCH endpoint: send a valid PATCH request via curl/Postman to /api/projects/{id} and confirm the response contains updated fields and the database reflects the changes

## 2. Edit page route

- [x] 2.1 Create pp/projects/[id]/edit/page.tsx as a server component that fetches the project by ID from Supabase, returns 404 if not found, and renders <ProjectForm projectId={id} initialData={{ client_name, budget_cents, committed_hours, hourly_rate_cents, start_date, end_date }}>
- [x] 2.2 Verify edit page: navigate to /projects/a0000000-0000-0000-0000-000000000001/edit and confirm the form displays pre-filled values from the seed data; modify a field, submit, and confirm redirect to project detail page with updated values shown

## 3. Navigation fix

- [x] 3.1 Fix "Back to projects" link on the edit page to navigate to /projects (project list) instead of / (dashboard); if the link is shared via project-detail-client.tsx, ensure both pages use correct targets
- [x] 3.2 Verify navigation: click "Back to projects" from the edit page and confirm it lands on /projects showing the project list

## 4. Integration verification

- [x] 4.1 End-to-end flow: create a new project ? navigate to its edit page ? update budget from seed value (e.g., 10,000,000 cents) to a different amount ? submit ? verify dashboard KPI cards reflect the new budget in margin calculations
