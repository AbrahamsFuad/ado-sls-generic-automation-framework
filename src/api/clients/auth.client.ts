import type { APIResponse } from '@playwright/test';
import type { ApiClient } from '../api-client';

export type LoginRequest = {
  username: string;
  password: string;
  /** DummyJSON token lifetime in minutes; defaults to 60 when omitted. */
  expiresInMins?: number;
};

export type LoginResponse = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  accessToken: string;
  refreshToken: string;
};

export type CurrentUser = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
};

/**
 * Reference client for the public DummyJSON auth API (https://dummyjson.com).
 * Copy this shape for real service clients: transport stays in ApiClient,
 * endpoint knowledge stays here, assertions stay in the tests.
 */
export class AuthClient {
  constructor(private readonly api: ApiClient) {}

  async login(credentials: LoginRequest): Promise<APIResponse> {
    return this.api.post('/auth/login', { data: credentials });
  }

  async me(accessToken: string): Promise<APIResponse> {
    return this.api.get('/auth/me', { headers: { Authorization: `Bearer ${accessToken}` } });
  }
}
