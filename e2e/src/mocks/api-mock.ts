import type { Page, Request } from '@playwright/test';

export interface MockResponse {
  status?: number;
  body?: Record<string, unknown>;
  /** Artificial latency, useful to assert loading states. */
  delayMs?: number;
}

/** Records the requests that reached a mocked endpoint so tests can assert on the payload. */
export class RequestRecorder {
  readonly calls: Request[] = [];

  get count(): number {
    return this.calls.length;
  }

  /** Parsed body of the last request (JSON or form-urlencoded). */
  lastPayload<T = unknown>(): T {
    const last = this.calls.at(-1);
    if (!last) throw new Error('No request was recorded for this endpoint');
    return last.postDataJSON() as T;
  }
}

/**
 * Network-level test doubles for the form APIs.
 *
 * The suite runs against a live environment, so every state-changing request
 * (contact form, membership application, password reset) MUST be mocked:
 * tests may never send real e-mails or create real applications.
 */
export class ApiMock {
  constructor(private readonly page: Page) {}

  async respond(endpoint: string, { status = 200, body = {}, delayMs = 0 }: MockResponse = {}) {
    const recorder = new RequestRecorder();
    await this.page.route(endpoint, async (route) => {
      recorder.calls.push(route.request());
      if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));
      await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    });
    return recorder;
  }

  succeed(endpoint: string, body: Record<string, unknown> = { success: true }) {
    return this.respond(endpoint, { status: 200, body });
  }

  fail(endpoint: string, status = 500, body: Record<string, unknown> = {}) {
    return this.respond(endpoint, { status, body });
  }

  /**
   * Simulates a rejected NextAuth credentials sign-in. NextAuth (v4) answers with a JSON
   * `{ url }` whose `error` query parameter carries the message the login form displays.
   */
  async authFailure(endpoint: string, message: string, { delayMs = 0 }: { delayMs?: number } = {}) {
    const recorder = new RequestRecorder();
    await this.page.route(endpoint, async (route) => {
      recorder.calls.push(route.request());
      if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));
      const origin = new URL(route.request().url()).origin;
      const url = `${origin}/api/auth/error?error=${encodeURIComponent(message)}`;
      await route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ url }) });
    });
    return recorder;
  }

  async networkError(endpoint: string) {
    const recorder = new RequestRecorder();
    await this.page.route(endpoint, async (route) => {
      recorder.calls.push(route.request());
      await route.abort('internetdisconnected');
    });
    return recorder;
  }
}
