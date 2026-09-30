#!/usr/bin/env node
/**
 * Allure trend graphs only work when the previous report's `history` folder is
 * copied into the new results before generating. CI restores `reports/allure-history`
 * from the pipeline cache/artifact, then saves it again after generation.
 *
 * Usage: node scripts/allure-history.mjs <clean|restore|save>
 */
import { cp, mkdir, rm, access } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const paths = {
  reports: path.join(root, 'reports'),
  results: path.join(root, 'reports', 'allure-results'),
  report: path.join(root, 'reports', 'allure-report'),
  history: path.join(root, 'reports', 'allure-history'),
};

const exists = async (target) => {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
};

const clean = async () => {
  await rm(paths.results, { recursive: true, force: true });
  await rm(paths.report, { recursive: true, force: true });
  console.log('Cleared Allure results and report (history retained).');
};

const restore = async () => {
  await mkdir(paths.results, { recursive: true });

  if (!(await exists(paths.history))) {
    console.log('No Allure history found; the first report has no trend data.');
    return;
  }

  await cp(paths.history, path.join(paths.results, 'history'), { recursive: true });
  console.log('Restored Allure history into the results folder.');
};

const save = async () => {
  const generatedHistory = path.join(paths.report, 'history');
  const resultsHistory = path.join(paths.results, 'history');
  const historySource = (await exists(generatedHistory)) ? generatedHistory : resultsHistory;

  if (!(await exists(historySource))) {
    console.log('No generated history to save; skipping.');
    return;
  }

  await rm(paths.history, { recursive: true, force: true });
  await mkdir(path.dirname(paths.history), { recursive: true });
  await cp(historySource, paths.history, { recursive: true });
  console.log('Saved Allure history for the next run.');
};

const commands = { clean, restore, save };
const command = process.argv[2];

if (!commands[command]) {
  console.error(`Unknown command "${command ?? ''}". Use clean, restore, or save.`);
  process.exit(1);
}

await commands[command]();
