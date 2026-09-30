# Test Case Catalog

This catalog describes the test cases currently discovered from `tests/api` and `tests/ui`. Tags in the test names support targeted smoke and regression runs.

## Summary

| Category | Suite | Test cases | Smoke | Regression |
| --- | --- | ---: | ---: | ---: |
| API | DummyJSON Auth Suite (reference example) | 3 | 2 | 1 |
| UI | SauceDemo login (reference example) | 3 | 1 | 2 |
| **Total** | | **6** | **3** | **3** |

## API Test Cases

Source: [`tests/api/auth.api.spec.ts`](../tests/api/auth.api.spec.ts)

Default target: [DummyJSON](https://dummyjson.com), overridden with `API_BASE_URL`.

### API-001: Successful authentication

| Field | Details |
| --- | --- |
| Test name | `POST /auth/login - Successful authentication @smoke` |
| Type | Positive API authentication |
| Tag | `@smoke` |
| Preconditions | Valid credentials are available from `API_USERNAME` and `API_PASSWORD`, or the reference defaults are used. |
| Action | Submit the username, password, and a 30-minute token lifetime to `POST /auth/login`. |
| Expected result | The response status is `200`; the returned username matches the request; access and refresh tokens are present. |

### API-002: Return authenticated user details

| Field | Details |
| --- | --- |
| Test name | `GET /auth/me - Return the authenticated user details @smoke` |
| Type | Positive authenticated API request |
| Tag | `@smoke` |
| Preconditions | Valid credentials can be exchanged for an access token. |
| Action | Authenticate through `POST /auth/login`, then call `GET /auth/me` with the returned bearer token. |
| Expected result | The response status is `200`; the username matches the authenticated user; the email contains `@`. |

### API-003: Reject an invalid token

| Field | Details |
| --- | --- |
| Test name | `GET /auth/me - Reject an invalid token @regression` |
| Type | Negative authorization |
| Tag | `@regression` |
| Preconditions | None. |
| Action | Call `GET /auth/me` with `not-a-valid-token` as the bearer token. |
| Expected result | The response status is `401`; the response message contains `Invalid/Expired Token!`. |

## UI Test Cases

Source: [`tests/ui/login.ui.spec.ts`](../tests/ui/login.ui.spec.ts)

Default target: [SauceDemo](https://www.saucedemo.com), overridden with `UI_BASE_URL`.

### UI-001: Valid credentials reach inventory

| Field | Details |
| --- | --- |
| Test name | `valid credentials reach the inventory page @smoke` |
| Type | Positive login journey |
| Tag | `@smoke` |
| Preconditions | The SauceDemo login page is available and the standard user is active. |
| Action | Open the login page and sign in as `standard_user`. |
| Expected result | The inventory page title is `Products` and at least one inventory item is displayed. |

### UI-002: Locked-out user sees an error

| Field | Details |
| --- | --- |
| Test name | `locked out user sees an error @regression` |
| Type | Negative login journey |
| Tag | `@regression` |
| Preconditions | The SauceDemo login page is available and `locked_out_user` remains locked. |
| Action | Open the login page and attempt to sign in as `locked_out_user`. |
| Expected result | A login error containing `locked out` is displayed. |

### UI-003: Adding an item updates the cart badge

| Field | Details |
| --- | --- |
| Test name | `adding an item updates the cart badge @regression` |
| Type | Authenticated inventory journey |
| Tag | `@regression` |
| Preconditions | The standard user can sign in and inventory contains at least one item. |
| Action | Sign in as `standard_user` and add the first inventory item to the cart. |
| Expected result | The cart badge displays `1`. |

## Other Categories

The framework has a database test project and a `DatabaseClient` contract, but there are currently no `*.db.spec.ts` test cases. OpenAPI validation is a build check run through `npm run test:contract`; it is not a Playwright API test case and is therefore not counted above.

## Running by Category

```powershell
npm run test:api
npm run test:ui
npm run test:smoke
npm run test:regression
```