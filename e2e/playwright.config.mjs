import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: '**/*.pw.mjs',
  reporter: 'list',
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:4179',
    colorScheme: 'light',
    trace: 'retain-on-failure',
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
      : {},
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobiel', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
  webServer: {
    // Test either the prerendered build or the fast development server locally.
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    command:
      process.env.PLAYWRIGHT_USE_DIST === '1'
        ? 'PORT=4179 node scripts/serve-dist.mjs'
        : 'npm run dev -- --host 127.0.0.1 --port 4179 --strictPort',
    url: 'http://127.0.0.1:4179',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
