import { http } from "msw";
import { API_URL, fakeJsonServer } from "./fakeApi";
import type { FakeResponse } from "./fakeApi";
import { server } from "./server";

export interface RecordedRequest {
  method: string;
  url: URL;
  body: string;
}

/**
 * Overrides the default handler for the current test: records every request
 * sent to the API and answers through the fake API (or `override`).
 */
export const recordRequests = (
  override?: (req: RecordedRequest) => FakeResponse | undefined,
): RecordedRequest[] => {
  const requests: RecordedRequest[] = [];
  server.use(
    http.all(`${API_URL}/*`, async ({ request }) => {
      const recorded = {
        method: request.method,
        url: new URL(request.url),
        body: await request.text(),
      };
      requests.push(recorded);
      const res =
        override?.(recorded) ??
        fakeJsonServer(request.method, request.url, recorded.body || null);
      return new Response(res.status === 204 ? null : res.body, {
        status: res.status,
        headers: res.headers,
      });
    }),
  );
  return requests;
};
