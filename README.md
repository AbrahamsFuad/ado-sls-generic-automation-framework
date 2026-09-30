# SLS Playwright TypeScript Test Framework

Modular Playwright baseline framework for Sanlam Life & Savings (SLS).

## Purpose

This project provides a common TypeScript foundation for:

- API functional, negative, contract, smoke, and regression testing.
- UI journeys when API-level coverage is not sufficient.
- Database verification when a project has a justified need for it.
- Allure and JUnit reporting in CI, with the default Playwright HTML report locally.
- OpenAPI specification validation before API tests run.

The repository contains no default Playwright sample tests and no fake service endpoint. Add project-specific tests under the appropriate test area.

## Documentation

- [Test case catalog](docs/test-cases.md)
- [Framework architecture](docs/architecture.md)

## Structure

```text
sls-playwright-api-framework/
  .github/workflows/       GitHub Actions pipeline
  contracts/openapi/       Approved OpenAPI specifications
  reports/                 All generated reports and history (git-ignored)
  scripts/                 Validation and support scripts
  src/
    api/                   Transport and domain API clients
    config/                Environment and reporter configuration
    db/                    Database adapter contracts
    fixtures/              Shared Playwright fixtures
    ui/pages/              Page objects for project UI coverage
  tests/
    api/                   *.api.spec.ts files
    db/                    *.db.spec.ts files
    ui/                    *.ui.spec.ts files
  .env.example             Safe configuration template
  azure-pipelines.yml      Azure DevOps pipeline
  playwright.config.ts     Test projects and reporters
  tsconfig.json            TypeScript compiler settings
```

## Setup

From this directory:

```powershell
npm install
npx playwright install
Copy-Item .env.example .env
```

> **PowerShell + `npm`/`npx` fails with "is not digitally signed"?** Some machines enforce an
> `AllSigned` execution policy at the Machine Policy level (organization GPO), which blocks the
> unsigned `npm.ps1`/`npx.ps1` shims and cannot be overridden with `Set-ExecutionPolicy
> -Scope CurrentUser`. Use the `.cmd` entry points instead, which aren't subject to script
> execution policy:
>
> ```powershell
> npm.cmd install
> npx.cmd playwright install
> ```
>
> All `npm run ...` commands below can be run the same way as `npm.cmd run ...`.

Set `API_BASE_URL` and any project credentials in `.env`. Secrets must come from an approved secret store in CI; do not commit `.env`.

Out of the box the API project targets the public [DummyJSON](https://dummyjson.com) sandbox so the framework is runnable immediately. See [src/api/clients/auth.client.ts](src/api/clients/auth.client.ts) and [tests/api/auth.api.spec.ts](tests/api/auth.api.spec.ts) for the reference client/test pair, then point `API_BASE_URL` at the real service and replace them. If a corporate TLS-inspecting proxy causes `unable to get local issuer certificate`, set `IGNORE_HTTPS_ERRORS=true` in `.env`.

The UI project targets the public [SauceDemo](https://www.saucedemo.com) sandbox the same way. See [src/ui/pages/login.page.ts](src/ui/pages/login.page.ts), [src/ui/pages/inventory.page.ts](src/ui/pages/inventory.page.ts), and [tests/ui/login.ui.spec.ts](tests/ui/login.ui.spec.ts) for the reference page objects/test, then point `UI_BASE_URL` at the real app and replace them. If `npx playwright install` fails with the same certificate error, retry with `NODE_TLS_REJECT_UNAUTHORIZED=0` set for that single command only (it disables TLS verification for the whole Node process, so never leave it set).

## Commands

```powershell
npm run test:list       # Confirm discovered tests and projects
npm run test:api       # API tests only
npm run test:ui        # UI tests only
npm run test:db        # DB tests only
npm run test:smoke     # Tests tagged @smoke
npm run test:regression # Tests tagged @regression
npm run test:contract  # Validate contracts/openapi/api.yaml
npm run typecheck      # TypeScript check with no emit
npm test                # Run the complete suite
```

Reporting commands:

```powershell
npm run report:show     # Open the local Playwright HTML report
npm run allure:serve    # Generate and open a throwaway Allure report from raw results
npm run allure:generate # Build reports/allure-report with trend history
npm run allure:open     # Open the generated Allure report
npm run allure:clean    # Clear results and report, keep history
```

Every `npm test` run writes the Playwright HTML report, a JUnit file, and Allure raw results
(`reports/allure-results`) regardless of `CI` while trend/history setup is in progress (see
[src/config/reporting.ts](src/config/reporting.ts)). Generate and view the Allure report with:

```powershell
npm test
npm run allure:serve
```

If `npm.cmd`/`npx.cmd` are unavailable, call the binaries directly instead:

```powershell
node node_modules/@playwright/test/cli.js test
node node_modules/allure-commandline/bin/allure generate reports/allure-results --clean --output reports/allure-report
node node_modules/allure-commandline/bin/allure open reports/allure-report
```

Every request made through `ApiClient` (`get`/`post`/`put`/`patch`/`delete`) automatically attaches the request
and response (method, URL, headers, body) to the Playwright/Allure report for the running test, with
password/token/authorization values redacted. No extra code is needed in individual tests.

## API test pattern

Use the shared fixture and keep HTTP transport details in clients:

```typescript
import { test, expect } from '../../src/fixtures/api.fixture';

test('returns the member profile @smoke', async ({ apiClient }) => {
  const response = await apiClient.get('/members/member-123');

  expect(response.ok()).toBeTruthy();
  expect(response.status()).toBe(200);
  await expect(await response.json()).toMatchObject({ id: 'member-123' });
});
```

For real projects, prefer a domain client under `src/api/clients` and assert business meaning, schema, headers, authorization, and side effects. Do not make status-only assertions the default.

## Reporting

Reporters are selected in [src/config/reporting.ts](src/config/reporting.ts) based on the `CI` environment variable.

| Environment | Reporters | Why |
| --- | --- | --- |
| Local (`CI` unset) | `list` + Playwright HTML | Fast feedback with no extra tooling. |
| CI (`CI=true`) | `list` + JUnit + Allure | JUnit feeds the pipeline test dashboard; Allure is published as a rich artifact. |

No flags are needed. Azure DevOps and GitHub Actions both set `CI=true` automatically, and the supplied pipelines set it explicitly.

### Report folder layout

Everything generated lives under a single `reports/` folder so a pipeline can publish one path and a local clean is one delete. The folder is git-ignored.

```text
reports/
  allure-results/    Raw Allure result JSON produced by the test run
  allure-report/     Generated, browsable Allure report
  allure-history/    Trend history carried between runs
  junit/results.xml  JUnit XML consumed by Azure DevOps / GitHub
  html/              Playwright HTML report (local runs)
  test-artifacts/    Traces, screenshots, and videos
```

### Allure trend history

Allure only draws trend graphs when the previous report's `history` folder is copied into the new results. [scripts/allure-history.mjs](scripts/allure-history.mjs) handles this:

- `restore` copies `reports/allure-history` into `reports/allure-results/history` before generation.
- `save` copies the generated `history` back to `reports/allure-history` after generation.
- `clean` clears results and the report but keeps history.

`npm run allure:generate` runs restore, generate, and save in order. Both pipelines cache `reports/allure-history` per branch so trends survive across builds.

### Viewing the CI report

Download the `allure-report` artifact from the build and open `index.html`. Modern Allure reports open directly from the file system; if your browser blocks local file access, run `npx allure open reports/allure-report` against the extracted folder.

## Branching strategy

Two long-lived branches, with all work done on short-lived feature branches.

```mermaid
%%{init: { 'gitGraph': { 'mainBranchName': 'master' } } }%%
gitGraph
  commit id: "master baseline"
  branch dev
  commit id: "dev baseline"
  branch feature/api-member-profile
  commit id: "test work"
  commit id: "review fixes"
  checkout dev
  merge feature/api-member-profile id: "PR into dev"
  checkout master
  merge dev id: "ready for CI"
```

| Branch | Purpose | Protection |
| --- | --- | --- |
| `master` | Code that is ready to run in CI. The pipeline runs on every push and on the nightly schedule. | No direct pushes. Only merges from `dev`. |
| `dev` | Integration branch. All feature work lands here first. | No direct pushes. Pull request only, with review. |
| `feature/*` | Short-lived work branches created from `dev`. | None; delete after merge. |

Workflow:

1. Branch from `dev`: `git checkout dev; git pull; git checkout -b feature/short-description`.
2. Commit focused changes and push the branch.
3. Raise a pull request into `dev`. The pipeline runs contract validation, the type check, and the test suite; Allure and JUnit artifacts are attached to the run.
4. At least one reviewer approves. Resolve review comments on the same branch.
5. Squash-merge into `dev` and delete the feature branch.
6. When `dev` is stable and ready to run in CI, raise a pull request from `dev` into `master` and merge.

Naming conventions:

- `feature/<ticket>-<short-description>` for new coverage or framework changes.
- `fix/<ticket>-<short-description>` for defect fixes.
- `chore/<short-description>` for dependency and tooling maintenance.

Recommended branch policies on `dev` and `master`: require a successful pipeline run, require at least one approval, require linked work items, and disallow force pushes.

## Pipelines

Two ready-to-use pipelines are included. Both install dependencies and browsers, validate contracts, type-check, run the suite, generate Allure, and upload reports and artifacts.

### Azure DevOps

[azure-pipelines.yml](azure-pipelines.yml) triggers on `master` and `dev`, on pull requests into those branches, and nightly at 02:00.

- `PublishTestResults@2` sends `reports/junit/results.xml` to the build **Tests** tab.
- `PublishPipelineArtifact@1` uploads `allure-report`, `allure-results`, and `playwright-test-artifacts`.
- `Cache@2` keeps `reports/allure-history` per branch for trend graphs.

Create the pipeline from this YAML, then add `API_BASE_URL`, `UI_BASE_URL`, and `API_TOKEN` as pipeline variables. Mark `API_TOKEN` as secret. To render the Allure report inside Azure DevOps rather than as a download, install the Allure Report extension from the marketplace and add its publish task after generation.

### GitHub Actions

[.github/workflows/playwright-tests.yml](.github/workflows/playwright-tests.yml) triggers on pushes to `master` and `dev`, on pull requests into those branches, nightly, and on manual dispatch.

- `actions/upload-artifact` uploads `allure-report`, `allure-results`, `junit-results`, and `playwright-test-artifacts`.
- `mikepenz/action-junit-report` publishes a check run so failures surface on the pull request.
- `actions/cache` keeps `reports/allure-history` per branch.

Configure `API_BASE_URL` and `UI_BASE_URL` as repository variables and `API_TOKEN` as a repository secret.

### Bitbucket

Bitbucket Pipelines is not included by default. If the project uses Bitbucket, mirror the GitHub steps and declare the report folders under `artifacts:`, with `reports/junit/results.xml` picked up automatically by the built-in test reporting.

## OpenAPI contracts

Replace `contracts/openapi/api.yaml` with the approved service specification or add one file per service. The `test:contract` command validates syntax and structural correctness using `@apidevtools/swagger-parser`.

Breaking-change detection and provider/consumer contract tests should be added when a service has multiple consumers. Those checks belong in CI before merge.

## UI and database extensions

UI tests use `*.ui.spec.ts` and page objects under `src/ui/pages`. Keep UI coverage focused on journeys that cannot be proven at API level.

Database tests use `*.db.spec.ts`. Implement a project-specific adapter for `DatabaseClient` in `src/db/database-client.ts`; keep connection strings and credentials outside source control. Database checks should verify persistence or reconciliation outcomes, not duplicate the application’s internal implementation.

## CI quality gates

Recommended gates are:

1. OpenAPI validation and TypeScript/configuration checks.
2. API smoke tests on pull requests into `dev` and after deployment.
3. Affected-service regression tests on merge into `dev`.
4. Full regression and specialist security/performance suites on schedule or on merge into `master`.
5. Published Allure and JUnit evidence on every run, with explicit failure ownership.

The strategy document defines the broader SLS testing approach, risk tiers, and gate expectations.
