import { posts, users } from "./fixtures";

export const API_URL = "https://jsonplaceholder.typicode.com";

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Expose-Headers": "X-Total-Count",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

export interface FakeResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
}

type Row = Record<string, unknown>;

const collections: Record<string, Row[]> = {
  posts: posts as unknown as Row[],
  users: users as unknown as Row[],
};

const json = (
  status: number,
  data: unknown,
  extra: Record<string, string> = {},
): FakeResponse => ({
  status,
  headers: { ...CORS_HEADERS, "Content-Type": "application/json", ...extra },
  body: JSON.stringify(data),
});

const matchesQ = (row: Row, q: string) =>
  Object.values(row).some(
    (v) => typeof v === "string" && v.toLowerCase().includes(q.toLowerCase()),
  );

/**
 * A stateless imitation of jsonplaceholder (json-server): the same responses
 * are produced regardless of earlier writes. Shared by MSW (unit tests) and
 * Playwright `route` (E2E), so it imports neither.
 */
export const fakeJsonServer = (
  method: string,
  url: string,
  body: string | null,
): FakeResponse => {
  const { pathname, searchParams } = new URL(url);
  if (method === "OPTIONS") return { status: 204, headers: CORS_HEADERS, body: "" };

  const [resource, idPart] = pathname.split("/").filter(Boolean);
  const rows = collections[resource ?? ""];
  if (!rows) return json(404, {});
  const payload: Row = body ? (JSON.parse(body) as Row) : {};

  switch (method) {
    case "GET": {
      if (idPart !== undefined) {
        const row = rows.find((r) => String(r.id) === idPart);
        return row ? json(200, row) : json(404, {});
      }
      let result = rows;
      const ids = searchParams.getAll("id");
      if (ids.length) result = result.filter((r) => ids.includes(String(r.id)));
      const q = searchParams.get("q");
      if (q) result = result.filter((r) => matchesQ(r, q));
      const reserved = new Set(["id", "q", "_sort", "_order", "_start", "_end"]);
      for (const [key, value] of searchParams) {
        if (reserved.has(key)) continue;
        result = result.filter((r) => String(r[key]) === value);
      }
      const sort = searchParams.get("_sort");
      if (sort) {
        const dir = searchParams.get("_order")?.toUpperCase() === "DESC" ? -1 : 1;
        result = [...result].sort((a, b) => {
          const av = a[sort] as string | number;
          const bv = b[sort] as string | number;
          return av < bv ? -dir : av > bv ? dir : 0;
        });
      }
      const total = result.length;
      const start = searchParams.get("_start");
      const end = searchParams.get("_end");
      if (start !== null && end !== null) {
        result = result.slice(Number(start), Number(end));
      }
      return json(200, result, { "X-Total-Count": String(total) });
    }
    case "PUT":
    case "PATCH":
      return json(200, { ...payload, id: Number(idPart) });
    case "POST":
      return json(201, { ...payload, id: rows.length + 1 });
    case "DELETE":
      return json(200, {});
    default:
      return json(405, {});
  }
};
