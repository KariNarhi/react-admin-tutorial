import { test as base, expect } from "@playwright/test";
import type { Request } from "@playwright/test";
import { API_URL, fakeJsonServer } from "../src/test/fakeApi";

export const BASE_URL = "http://localhost:4173";

/** Storage state that makes the stub authProvider consider the user logged in. */
export const loggedIn = {
  cookies: [],
  origins: [
    {
      origin: BASE_URL,
      localStorage: [{ name: "username", value: "kari" }],
    },
  ],
};

export const test = base.extend<{ api: Request[] }>({
  // auto fixture: every test runs against the fake API, never the real one
  api: [
    async ({ context }, use) => {
      const seen: Request[] = [];
      // block any other external request (registered first: later routes win)
      await context.route(
        (url) => !["localhost", "127.0.0.1"].includes(url.hostname),
        (route) => route.abort(),
      );
      await context.route(`${API_URL}/**`, async (route) => {
        const request = route.request();
        seen.push(request);
        const { status, headers, body } = fakeJsonServer(
          request.method(),
          request.url(),
          request.postData(),
        );
        await route.fulfill({ status, headers, body });
      });
      await use(seen);
    },
    { auto: true },
  ],
});

export { expect };
