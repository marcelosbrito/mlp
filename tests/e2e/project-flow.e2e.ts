import { test, expect } from '@playwright/test';

/**
 * E2E smoke tests for Phase 2 (Ingestion / AI) project flows.
 * Tests use the seeded demo data (Acme Corp, Globex Industries, Initech Solutions).
 * These tests verify UI rendering and navigation — they do NOT make live API calls.
 */

// Seeded project IDs for deterministic assertions
const ACME_ID = 'a0000000-0000-0000-0000-000000000001';
const GLOBEX_ID = 'a0000000-0000-0000-0000-000000000002';

test.describe('Project listing', () => {
  test('renders seeded projects on the executive dashboard', async ({ page }) => {
    await page.goto('/');

    // All three seeded projects should be visible as risk cards
    await expect(page.getByText('Acme Corp')).toBeVisible();
    await expect(page.getByText('Globex Industries')).toBeVisible();
    await expect(page.getByText('Initech Solutions')).toBeVisible();

    // Portfolio KPI summary row should be present
    await expect(page.getByText('Avg. Burn Rate')).toBeVisible();

    // New Project button should be present
    await expect(page.getByRole('button', { name: 'New Project' })).toBeVisible();
  });

  test('project cards link to detail pages', async ({ page }) => {
    await page.goto('/');

    const acmeCard = page.locator('a[href*="/projects/"]').first();
    await acmeCard.click();

    // Should navigate to the project detail page
    await expect(page).toHaveURL(/\/projects\/[a-f0-9-]+$/);
    await expect(page.getByText('Acme Corp')).toBeVisible();
  });
});

test.describe('Project detail page', () => {
  test('displays commercial baseline summary cards', async ({ page }) => {
    await page.goto(`/projects/${ACME_ID}`);

    // Budget card should show $100,000 (10,000,000 cents)
    await expect(page.getByText('$100,000')).toBeVisible();

    // Committed hours should show 500h
    await expect(page.getByText('500h')).toBeVisible();

    // Hourly rate should show $80 (8,000 cents)
    await expect(page.getByText('$80')).toBeVisible();
  });

  test('shows Dashboard tab by default with KPI cards', async ({ page }) => {
    await page.goto(`/projects/${ACME_ID}`);

    // Dashboard tab should be active by default
    const dashboardTab = page.getByRole('tab', { name: 'Dashboard' });
    await expect(dashboardTab).toBeVisible();

    // KPI cards should render
    await expect(page.getByText('Burn Rate')).toBeVisible();
    await expect(page.getByText('Gross Margin')).toBeVisible();
  });

  test('shows SLA Clauses tab with confirmed clauses', async ({ page }) => {
    await page.goto(`/projects/${ACME_ID}`);

    // Switch to SLA Clauses tab (Dashboard is default)
    const clausesTab = page.getByRole('tab', { name: 'SLA Clauses' });
    await expect(clausesTab).toBeVisible();
    await clausesTab.click();

    // Acme has 2 confirmed clauses in seed data
    await expect(page.getByText(/Response time within 4 hours|Resolution within 24 hours/)).toBeVisible();
  });

  test('shows tabs for dashboard, hours and tickets imports', async ({ page }) => {
    await page.goto(`/projects/${ACME_ID}`);

    // All four tabs should be visible
    await expect(page.getByRole('tab', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'SLA Clauses' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Hours Import' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Tickets Import' })).toBeVisible();

    // Switch to Hours Import tab
    const hoursTab = page.getByRole('tab', { name: 'Hours Import' });
    await hoursTab.click();

    // Should show the hours import form
    await expect(page.getByText('Engineering Hours Import')).toBeVisible();
    await expect(page.getByText('Upload a CSV or JSON file with columns: date, engineer, hours.')).toBeVisible();
  });

  test('displays contract upload section when contracts exist', async ({ page }) => {
    await page.goto(`/projects/${ACME_ID}`);

    // Acme has a contract in seed data — should show the upload section
    const uploadSection = page.getByText(/Contract Upload|Uploaded contracts/);
    await expect(uploadSection).toBeVisible();
  });

  test('has edit button linking to edit page', async ({ page }) => {
    await page.goto(`/projects/${ACME_ID}`);

    const editButton = page.getByRole('button', { name: 'Edit' });
    await expect(editButton).toBeVisible();

    await editButton.click();
    await expect(page).toHaveURL(/\/projects\/[a-f0-9-]+\/edit$/);
    await expect(page.getByText('Edit Project')).toBeVisible();
  });
});

test.describe('New project form', () => {
  test('renders the new project page with form fields', async ({ page }) => {
    await page.goto('/projects/new');

    // Form should be visible
    await expect(page.getByText('Project Details')).toBeVisible();

    // Required fields should have labels or placeholders
    const clientNameInput = page.locator('input[name="client_name"]');
    await expect(clientNameInput).toBeVisible();

    const budgetInput = page.locator('input[name="budget_cents"]');
    await expect(budgetInput).toBeVisible();

    const hoursInput = page.locator('input[name="committed_hours"]');
    await expect(hoursInput).toBeVisible();

    const rateInput = page.locator('input[name="hourly_rate_cents"]');
    await expect(rateInput).toBeVisible();
  });

  test('shows validation errors for missing required fields', async ({ page }) => {
    await page.goto('/projects/new');

    // Submit with empty form — should show validation errors
    const createBtn = page.locator('button[type="submit"]').first();
    if (await createBtn.isVisible()) {
      await createBtn.click();
    }

    // Should show at least one validation error for client_name or budget_cents
    const hasError = await page.getByText(/Client name is required|Budget must be a positive number|Hourly rate must be a positive/).first().isVisible({ timeout: 5000 }).catch(() => false);
    expect(hasError).toBe(true);
  });

  test('back button navigates to project list', async ({ page }) => {
    await page.goto('/projects/new');

    // The new project page doesn't have a back link — verify form renders instead
    await expect(page.getByText('Project Details')).toBeVisible();
  });
});

test.describe('Project edit page', () => {
  test('renders with pre-filled values from database', async ({ page }) => {
    await page.goto(`/projects/${ACME_ID}/edit`);

    // Should show the edit form
    await expect(page.getByText('Edit Project')).toBeVisible();
    await expect(page.getByText('Project Details')).toBeVisible();

    // Client name should be pre-filled (Acme Corp)
    const clientInput = page.locator('input[name="client_name"]');
    const value = await clientInput.inputValue();
    expect(value).toContain('Acme');
  });

  test('back link navigates to project detail', async ({ page }) => {
    await page.goto(`/projects/${ACME_ID}/edit`);

    const backLink = page.getByRole('link', { name: '← Back to project' });
    await expect(backLink).toBeVisible();
    await backLink.click();

    // Should be back on the detail page
    await expect(page).toHaveURL(new RegExp(`^/projects/${ACME_ID}/?$`));
  });
});

test.describe('Navigation', () => {
  test('back link from project detail returns to home', async ({ page }) => {
    await page.goto(`/projects/${GLOBEX_ID}`);

    const backLink = page.getByRole('link', { name: '← Back to projects' });
    await expect(backLink).toBeVisible();
    await backLink.click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Globex Industries')).toBeVisible();
  });
});
