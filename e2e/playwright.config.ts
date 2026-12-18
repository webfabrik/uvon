import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
import { env } from './src/utils/env';

/**
 * Tag strategy
 *  @smoke       – fast, critical-path checks (run on every deploy)
 *  @regression  – full functional coverage
 *  @a11y        – axe-core accessibility scans
 *  @mobile      – mobile-only behaviour (runs exclusively on mobile projects)
 *  @known-issue – documents an open defect via test.fail(); turns red once it is fixed
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? 2 : 0,
  workers: env.isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: env.isCI
    ? [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }], ['github']]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: env.baseUrl,
    locale: 'nl-NL',
    timezoneId: 'Europe/Amsterdam',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },

  // Localhost: start the app from the repo root against a local, seeded database.
  // CI runs the production build (`npm run build` first); locally the dev server is used or reused.
  webServer: env.isLocal
    ? {
        command: `npm run ${env.isCI ? 'start' : 'dev'} -- -p ${new URL(env.baseUrl).port || 3000}`,
        cwd: '..',
        url: env.baseUrl,
        reuseExistingServer: !env.isCI,
        timeout: 120_000,
      }
    : undefined,

  projects: [
    // Desktop
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, grepInvert: /@mobile/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, grepInvert: /@mobile/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, grepInvert: /@mobile/ },
    // Mobile: smoke + mobile-specific behaviour only
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, grep: /@mobile|@smoke/ },
    { name: 'mobile-safari', use: { ...devices['iPhone 15'] }, grep: /@mobile|@smoke/ },
  ],
});
