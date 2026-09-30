import { test as base, expect } from '@playwright/test';
import { ApiClient } from '../api/api-client';
import { AuthClient } from '../api/clients/auth.client';

type ApiFixtures = {
  apiClient: ApiClient;
  authClient: AuthClient;
};

export const test = base.extend<ApiFixtures>({
  apiClient: async ({ request }, use) => {
    await use(new ApiClient(request));
  },
  authClient: async ({ apiClient }, use) => {
    await use(new AuthClient(apiClient));
  },
});

export { expect };
