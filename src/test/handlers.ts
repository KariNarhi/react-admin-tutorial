import { http } from "msw";
import { API_URL, fakeJsonServer } from "./fakeApi";

export const handlers = [
  http.all(`${API_URL}/*`, async ({ request }) => {
    const body = ["GET", "HEAD", "OPTIONS", "DELETE"].includes(request.method)
      ? null
      : await request.text();
    const { status, headers, body: out } = fakeJsonServer(
      request.method,
      request.url,
      body,
    );
    return new Response(status === 204 ? null : out, { status, headers });
  }),
];
