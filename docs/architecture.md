# Framework Architecture

The framework separates test intent from endpoint and browser implementation details. Playwright projects discover specs by filename, fixtures construct the dependencies used by each test, and shared reporting captures evidence from every run.

## Component Diagram

```mermaid
flowchart TB
  Engineer[Engineer or CI pipeline]
  Config[playwright.config.ts]

  subgraph Validation[Pre-test validation]
    Contract[OpenAPI contract]
    Validator[Swagger Parser validator]
    Contract --> Validator
  end

  subgraph Runner[Playwright test runner]
    ApiSpecs[API specs<br/>*.api.spec.ts]
    UiSpecs[UI specs<br/>*.ui.spec.ts]
    DbSpecs[DB specs<br/>*.db.spec.ts]
  end

  subgraph ApiLayer[API automation layer]
    ApiFixture[API fixture]
    AuthClient[Domain clients<br/>AuthClient]
    ApiClient[ApiClient<br/>HTTP verbs, headers, redaction]
    RequestContext[Playwright APIRequestContext]
    ApiFixture --> AuthClient --> ApiClient --> RequestContext
    ApiFixture --> ApiClient
  end

  subgraph UiLayer[UI automation layer]
    UiFixture[UI fixture]
    Pages[Page objects<br/>LoginPage and InventoryPage]
    BasePage[BasePage<br/>navigation and named steps]
    Browser[Playwright browser and page]
    UiFixture --> Pages --> BasePage --> Browser
  end

  subgraph DataLayer[Optional database layer]
    DbClient[DatabaseClient contract]
    Database[(Project database)]
    DbClient --> Database
  end

  ApiSystem[API under test]
  WebApp[Web application under test]

  subgraph Evidence[Reporting and evidence]
    ReporterConfig[Reporting configuration]
    Html[Playwright HTML]
    Junit[JUnit XML]
    Allure[Allure results and report]
    Artifacts[Traces, screenshots, videos]
    History[Allure trend history]
    ReporterConfig --> Html
    ReporterConfig --> Junit
    ReporterConfig --> Allure
    ReporterConfig --> Artifacts
    History <--> Allure
  end

  Engineer --> Validation
  Engineer --> Config
  Config --> Runner
  Config --> ReporterConfig
  ApiSpecs --> ApiFixture
  UiSpecs --> UiFixture
  DbSpecs -.-> DbClient
  RequestContext --> ApiSystem
  Browser --> WebApp
  Runner --> ReporterConfig
```

Dashed lines represent extension points that are configured but do not yet have executable test specs.

## Execution Flow

1. Azure DevOps or a developer validates `contracts/openapi/api.yaml` and starts a Playwright command.
2. `playwright.config.ts` selects API, UI, or DB specs using their filename suffix and applies base URLs and runtime settings.
3. API fixtures provide `ApiClient` and domain clients. Domain clients own endpoint paths, while `ApiClient` owns HTTP transport, default headers, named report steps, evidence attachment, and secret redaction.
4. UI fixtures provide page objects. Page objects own locators and interactions, while test specs retain the assertions and journey intent.
5. The runner sends API traffic through `APIRequestContext` or browser actions through Playwright `Page` to the configured target system.
6. Reporters write HTML, JUnit, Allure, traces, screenshots, and videos beneath `reports/`. CI publishes JUnit results and report artifacts, while the history script preserves Allure trends between runs.

## Responsibilities

| Area | Responsibility |
| --- | --- |
| `tests/api` | API scenarios, business assertions, and smoke/regression tags. |
| `tests/ui` | User journeys and visible outcome assertions. |
| `src/fixtures` | Typed dependency construction for each Playwright test. |
| `src/api/clients` | Domain-specific endpoints and request/response types. |
| `src/api/api-client.ts` | Shared HTTP behavior, headers, request steps, evidence, and redaction. |
| `src/ui/pages` | Reusable browser locators and interactions. |
| `src/db` | Contract for project-specific database adapters. |
| `src/config/reporting.ts` | Environment loading, base URLs, output paths, and reporters. |
| `contracts/openapi` | Approved API specifications validated before test execution. |
| `scripts` | Contract validation and Allure history lifecycle. |
| `reports` | Generated evidence; not framework source. |
| `azure-pipelines.yml` | Dependency setup, validation, execution, and artifact publication. |
