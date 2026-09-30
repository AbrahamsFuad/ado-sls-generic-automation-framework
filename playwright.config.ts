import { defineConfig } from '@playwright/test';
import { reporters, reportPaths, isCI, apiBaseUrl, uiBaseUrl } from './src/config/reporting';

export default defineConfig({
  testDir: './tests',
  outputDir: reportPaths.testArtifacts,
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  reporter: reporters,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  use: {
    headless: isCI || process.env.PLAYWRIGHT_HEADLESS !== 'false',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    // Opt-in escape hatch for corporate TLS-inspecting proxies.
    ignoreHTTPSErrors: process.env.IGNORE_HTTPS_ERRORS === 'true',
  },
  projects: [
    {
      name: 'api',
      testMatch: /.*\.api\.spec\.ts/,
      // Falls back to the public DummyJSON sandbox used by the reference tests.
      use: { baseURL: apiBaseUrl },
    },
    {
      name: 'ui',
      testMatch: /.*\.ui\.spec\.ts/,
      // Falls back to the public SauceDemo sandbox used by the reference tests.
      use: { baseURL: uiBaseUrl },
    },
    {
      name: 'db',
      testMatch: /.*\.db\.spec\.ts/,
    },
  ],
});
