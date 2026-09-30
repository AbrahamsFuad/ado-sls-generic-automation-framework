import { test, type APIRequestContext, type APIResponse } from '@playwright/test';

export type ApiRequestOptions = {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
  data?: unknown;
  timeout?: number;
};

const SENSITIVE_KEY_PATTERN = /password|token|secret|authorization|cookie/i;

export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token = process.env.API_TOKEN,
  ) {}

  async get(path: string, options: ApiRequestOptions = {}): Promise<APIResponse> {
    return this.send('get', path, options);
  }

  async post(path: string, options: ApiRequestOptions = {}): Promise<APIResponse> {
    return this.send('post', path, options);
  }

  async put(path: string, options: ApiRequestOptions = {}): Promise<APIResponse> {
    return this.send('put', path, options);
  }

  async patch(path: string, options: ApiRequestOptions = {}): Promise<APIResponse> {
    return this.send('patch', path, options);
  }

  async delete(path: string, options: ApiRequestOptions = {}): Promise<APIResponse> {
    return this.send('delete', path, options);
  }

  private async send(
    method: 'get' | 'post' | 'put' | 'patch' | 'delete',
    path: string,
    options: ApiRequestOptions,
  ): Promise<APIResponse> {
    // test.step() gives each call its own entry in the Playwright/Allure step timeline.
    return test.step(`${method.toUpperCase()} ${path}`, async () => {
      const headers = this.headers(options.headers);
      const response = await this.request[method](path, { ...options, headers });
      await this.attachExchange(method, headers, options.data, response);
      return response;
    });
  }

  /** Attaches the request/response pair to the Playwright/Allure report for the running test. */
  private async attachExchange(
    method: string,
    headers: Record<string, string>,
    requestBody: unknown,
    response: APIResponse,
  ): Promise<void> {
    try {
      const info = test.info();
      const exchange = {
        request: { method: method.toUpperCase(), url: response.url(), headers: redact(headers), body: redact(requestBody) },
        response: { status: response.status(), headers: redact(response.headers()), body: redact(await readBody(response)) },
      };
      await info.attach(`${method.toUpperCase()} ${new URL(response.url()).pathname}`, {
        body: JSON.stringify(exchange, null, 2),
        contentType: 'application/json',
      });
    } catch {
      // Not running inside a Playwright test (e.g. a standalone script) - skip reporting.
    }
  }

  private headers(headers: Record<string, string> = {}) {
    return {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      ...headers,
    };
  }
}

async function readBody(response: APIResponse): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    try {
      return await response.text();
    } catch {
      return '<unreadable body>';
    }
  }
}

/** Masks credential-shaped values (passwords, tokens, auth headers) before they reach the report. */
function redact(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, val]) => [
        key,
        SENSITIVE_KEY_PATTERN.test(key) ? '***' : redact(val),
      ]),
    );
  }
  return value;
}

