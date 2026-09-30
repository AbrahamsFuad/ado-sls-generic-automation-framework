import type { ReporterDescription } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Every generated artefact lives under `reports/` so build agents can publish a
 * single folder and local runs stay easy to clean.
 */
export const reportPaths = {
  root: 'reports',
  html: 'reports/html',
  junit: 'reports/junit/results.xml',
  allureResults: 'reports/allure-results',
  allureReport: 'reports/allure-report',
  allureHistory: 'reports/allure-history',
  testArtifacts: 'reports/test-artifacts',
} as const;

export const isCI = Boolean(process.env.CI);

// Single source of truth for the DummyJSON fallback, shared by playwright.config.ts and the Allure environment panel.
export const apiBaseUrl = process.env.API_BASE_URL ?? 'https://dummyjson.com';

// Single source of truth for the SauceDemo fallback, shared by playwright.config.ts and the Allure environment panel.
export const uiBaseUrl = process.env.UI_BASE_URL ?? 'https://www.saucedemo.com';

const environmentInfo = {
  framework: 'Playwright',
  language: 'TypeScript',
  api_base_url: apiBaseUrl,
  ui_base_url: uiBaseUrl,
  test_environment: process.env.TEST_ENV ?? 'local',
  ci: String(isCI),
};

const allureReporter: ReporterDescription = [
  'allure-playwright',
  {
    resultsDir: reportPaths.allureResults,
    detail: false,
    suiteTitle: true,
    environmentInfo,
  },
];

// All reporters run on every invocation while trend/history setup is in progress; revisit the CI/local split later.
export const reporters: ReporterDescription[] = [
  ['list'],
  ['html', { outputFolder: reportPaths.html, open: 'never' }],
  ['junit', { outputFile: reportPaths.junit }],
  allureReporter,
];
