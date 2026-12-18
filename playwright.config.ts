import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run dev',
    port: 3000,
    // reuseServer removed — not supported in current Playwright version
    timeout: 60_000,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tdxpifdmecengvsdnmzr.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRkeHBpZmRtZWNlbmd2c2RubXpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNDU4NTAsImV4cCI6MjExMTgyMTg1MH0.H11EN23wfXz3qlK13dW-VGCHQHS5TAdiUFb4VGWt_zA',
    },
  },
  testMatch: /.*\.e2e\.ts$/,
});
