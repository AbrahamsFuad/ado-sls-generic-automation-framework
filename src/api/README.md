# API module

Keep transport concerns in `api-client.ts` and service-specific operations in `clients/`. Tests should express business behavior and assertions, not repeat URL/header construction.

`clients/auth.client.ts` is a working reference against the public DummyJSON API (`/auth/login`, `/auth/me`). Use it as the template for real service clients.
