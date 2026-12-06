import { http, HttpResponse } from "msw";
import { describe, expect, test } from "vitest";
import { HttpError } from "react-admin";
import dataProvider from "./dataProvider";
import { server } from "./test/server";

const BASE = "https://my.api.com";

interface Recorded {
  method: string;
  url: URL;
  body: string;
}

/** Answers every request on the placeholder API and records what was sent. */
const mockApi = (
  respond: (req: Recorded) => Response | Promise<Response>,
): Recorded[] => {
  const requests: Recorded[] = [];
  server.use(
    http.all(`${BASE}/*`, async ({ request }) => {
      const recorded = {
        method: request.method,
        url: new URL(request.url),
        body: await request.text(),
      };
      requests.push(recorded);
      return respond(recorded);
    }),
  );
  return requests;
};

const list = (rows: unknown[], range = "posts 0-9/42") =>
  HttpResponse.json(rows, { headers: { "Content-Range": range } });

describe("getList", () => {
  test("encodes sort, range and filter and reads the total", async () => {
    const requests = mockApi(() => list([{ id: 1 }]));
    const result = await dataProvider.getList("posts", {
      pagination: { page: 2, perPage: 10 },
      sort: { field: "title", order: "DESC" },
      filter: { q: "zebra" },
    });
    expect(result).toEqual({ data: [{ id: 1 }], total: 42 });
    const { url, method } = requests[0]!;
    expect(method).toBe("GET");
    expect(url.pathname).toBe("/posts");
    expect(url.searchParams.get("sort")).toBe('["title","DESC"]');
    expect(url.searchParams.get("range")).toBe("[10,19]");
    expect(url.searchParams.get("filter")).toBe('{"q":"zebra"}');
  });

  test("falls back to defaults when pagination and sort are missing", async () => {
    const requests = mockApi(() => list([]));
    // react-admin always passes both; the provider tolerates their absence
    await dataProvider.getList("posts", {
      filter: {},
    } as unknown as Parameters<typeof dataProvider.getList>[1]);
    const { url } = requests[0]!;
    expect(url.searchParams.get("sort")).toBe('["id","ASC"]');
    expect(url.searchParams.get("range")).toBe("[0,24]");
  });

  test("sends filter={} when the filter is undefined", async () => {
    const requests = mockApi(() => list([]));
    await dataProvider.getList("posts", {
      pagination: { page: 1, perPage: 5 },
      sort: { field: "id", order: "ASC" },
    } as unknown as Parameters<typeof dataProvider.getList>[1]);
    expect(requests[0]!.url.searchParams.get("filter")).toBe("{}");
  });

  test("throws when Content-Range is missing", async () => {
    mockApi(() => HttpResponse.json([]));
    await expect(
      dataProvider.getList("posts", {
        pagination: { page: 1, perPage: 5 },
        sort: { field: "id", order: "ASC" },
        filter: {},
      }),
    ).rejects.toThrow(/Content-Range/);
  });

  test("throws when the Content-Range total is not numeric", async () => {
    mockApi(() => list([], "posts 0-9/*"));
    await expect(
      dataProvider.getList("posts", {
        pagination: { page: 1, perPage: 5 },
        sort: { field: "id", order: "ASC" },
        filter: {},
      }),
    ).rejects.toBeInstanceOf(HttpError);
  });
});

describe("single and multiple records", () => {
  test("getOne", async () => {
    const requests = mockApi(() => HttpResponse.json({ id: 7 }));
    await expect(dataProvider.getOne("posts", { id: 7 })).resolves.toEqual({
      data: { id: 7 },
    });
    expect(requests[0]!.url.pathname).toBe("/posts/7");
  });

  test("getMany sends a filter with the ids", async () => {
    const requests = mockApi(() => HttpResponse.json([{ id: 1 }, { id: 2 }]));
    const result = await dataProvider.getMany("posts", { ids: [1, 2] });
    expect(result.data).toHaveLength(2);
    expect(requests[0]!.url.searchParams.get("filter")).toBe('{"id":[1,2]}');
  });

  test("getManyReference merges the target into the filter", async () => {
    const requests = mockApi(() => list([{ id: 1 }], "posts 0-0/1"));
    const result = await dataProvider.getManyReference("posts", {
      target: "userId",
      id: 3,
      pagination: { page: 1, perPage: 10 },
      sort: { field: "id", order: "ASC" },
      filter: { q: "a" },
    });
    expect(result.total).toBe(1);
    expect(requests[0]!.url.searchParams.get("filter")).toBe('{"q":"a","userId":3}');
    expect(requests[0]!.url.searchParams.get("range")).toBe("[0,9]");
  });
});

describe("writes", () => {
  test("update sends a PUT with the body", async () => {
    const requests = mockApi(({ body }) => HttpResponse.json(JSON.parse(body)));
    const result = await dataProvider.update("posts", {
      id: 1,
      data: { id: 1, title: "new" },
      previousData: { id: 1, title: "old" },
    });
    expect(result.data).toEqual({ id: 1, title: "new" });
    expect(requests[0]!.method).toBe("PUT");
    expect(requests[0]!.url.pathname).toBe("/posts/1");
    expect(JSON.parse(requests[0]!.body)).toEqual({ id: 1, title: "new" });
  });

  test("create returns the data with the new id", async () => {
    const requests = mockApi(() => HttpResponse.json({ id: 101 }, { status: 201 }));
    const result = await dataProvider.create("posts", { data: { title: "t" } });
    expect(result.data).toEqual({ title: "t", id: 101 });
    expect(requests[0]!.method).toBe("POST");
    expect(JSON.parse(requests[0]!.body)).toEqual({ title: "t" });
  });

  test("updateMany sends one request and returns the ids", async () => {
    const requests = mockApi(() => HttpResponse.json({}));
    const result = await dataProvider.updateMany("posts", {
      ids: [1, 2],
      data: { title: "x" },
    });
    expect(result).toEqual({ data: [1, 2] });
    expect(requests).toHaveLength(1);
    expect(requests[0]!.method).toBe("PUT");
    expect(requests[0]!.url.searchParams.get("filter")).toBe('{"id":[1,2]}');
    expect(JSON.parse(requests[0]!.body)).toEqual({ title: "x" });
  });

  test("delete sends a DELETE", async () => {
    const requests = mockApi(() => HttpResponse.json({ id: 4 }));
    const result = await dataProvider.delete("posts", {
      id: 4,
      previousData: { id: 4 },
    });
    expect(result.data).toEqual({ id: 4 });
    expect(requests[0]!.method).toBe("DELETE");
    expect(requests[0]!.url.pathname).toBe("/posts/4");
  });

  test("deleteMany sends one request and returns the ids", async () => {
    const requests = mockApi(() => HttpResponse.json({}));
    const result = await dataProvider.deleteMany("posts", { ids: [3, 4] });
    expect(result).toEqual({ data: [3, 4] });
    expect(requests).toHaveLength(1);
    expect(requests[0]!.method).toBe("DELETE");
    expect(requests[0]!.url.searchParams.get("filter")).toBe('{"id":[3,4]}');
  });
});

describe("errors", () => {
  test("a 500 becomes an HttpError with status and message", async () => {
    mockApi(() => HttpResponse.json({ message: "boom" }, { status: 500 }));
    const error = await dataProvider.getOne("posts", { id: 1 }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).status).toBe(500);
    expect((error as HttpError).message).toBe("boom");
  });

  test("a 401 becomes an HttpError with status 401", async () => {
    mockApi(() => HttpResponse.json({ message: "no" }, { status: 401 }));
    const error = await dataProvider.getOne("posts", { id: 1 }).catch((e: unknown) => e);
    expect((error as HttpError).status).toBe(401);
  });
});
