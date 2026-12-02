import { test, expect } from '../../src/fixtures/api.fixture';
import type { CurrentUser, LoginResponse } from '../../src/api/clients/auth.client';

const credentials = {
  username: process.env.API_USERNAME ?? 'emilys',
  password: process.env.API_PASSWORD ?? 'emilyspass',
  expiresInMins: 30,
};

test.describe('DummyJSON Auth Suite (reference example)', () => {
  test('POST /auth/login - Successful authentication @smoke', async ({ authClient }) => {
    const response = await authClient.login(credentials);

    expect(response.status()).toBe(200);

    const body: LoginResponse = await response.json();
    expect(body.username).toBe(credentials.username);
    expect(body.accessToken).toBeTruthy();
    expect(body.refreshToken).toBeTruthy();
  });

  test('GET /auth/me - Return the authenticated user details @smoke', async ({ authClient }) => {
    const login = await authClient.login(credentials);
    const { accessToken }: LoginResponse = await login.json();

    const response = await authClient.me(accessToken);

    expect(response.status()).toBe(200);

    const user: CurrentUser = await response.json();
    expect(user.username).toBe(credentials.username);
    expect(user.email).toContain('@');
  });

  test('GET /auth/me - Reject an invalid token @regression', async ({ authClient }) => {
    const response = await authClient.me('not-a-valid-token');

    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.message).toContain('Invalid/Expired Token!');
  });

  test('POST /auth/login - Reject login with invalid password @regression', async ({ authClient }) => {
    const response = await authClient.login({
      username: credentials.username,
      password: 'wrongpassword',
      expiresInMins: credentials.expiresInMins,
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.message).toContain('Invalid credentials');
  });
});
