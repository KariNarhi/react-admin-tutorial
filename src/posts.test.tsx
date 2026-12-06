import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Resource } from "react-admin";
import { describe, expect, test } from "vitest";
import { PostCreate, PostEdit, PostList } from "./posts";
import { UserList } from "./users";
import { CORS_HEADERS } from "./test/fakeApi";
import { mockViewport } from "./test/matchMedia";
import { recordRequests } from "./test/recorder";
import { renderAdmin } from "./test/renderAdmin";

const resources = (
  <>
    <Resource name="posts" list={PostList} edit={PostEdit} create={PostCreate} />
    <Resource name="users" list={UserList} />
  </>
);

const emptyList = {
  status: 200,
  headers: { ...CORS_HEADERS, "X-Total-Count": "0" },
  body: "[]",
};

/** Rows of the desktop table (without the header row). */
const bodyRows = () => {
  const table = document.querySelector("table") as HTMLElement;
  return within(table).getAllByRole("row").slice(1);
};

describe("PostList", () => {
  test("shows the desktop table with 10 rows and resolved user names", async () => {
    renderAdmin(resources, { initialEntries: ["/posts"] });
    expect(await screen.findByText(/1-10 of 12/)).toBeInTheDocument();
    const table = document.querySelector("table") as HTMLElement;
    for (const header of ["Id", "User", "Title", "Body"]) {
      expect(within(table).getByText(header)).toBeInTheDocument();
    }
    expect(bodyRows()).toHaveLength(10);
    // the user reference is resolved to a name
    expect((await within(table).findAllByText("Leanne Graham")).length).toBeGreaterThan(0);
    expect(within(table).getAllByRole("link", { name: /edit/i }).length).toBe(10);
  });

  test("page 2 shows the remaining 2 rows", async () => {
    const user = userEvent.setup();
    renderAdmin(resources, { initialEntries: ["/posts"] });
    await screen.findByText(/1-10 of 12/);
    await user.click(screen.getByLabelText(/go to page 2/i));
    expect(await screen.findByText(/11-12 of 12/)).toBeInTheDocument();
    await waitFor(() => expect(bodyRows()).toHaveLength(2));
  });

  test("renders a SimpleList and no table at 375px", async () => {
    mockViewport(375);
    renderAdmin(resources, { initialEntries: ["/posts"] });
    expect(await screen.findByText("sunt aut facere repellat")).toBeInTheDocument();
    expect(document.querySelector("table")).toBeNull();
    expect(screen.getAllByRole("listitem").length).toBeGreaterThan(0);
  });

  test("searching sends q and narrows the list", async () => {
    const user = userEvent.setup();
    const requests = recordRequests();
    renderAdmin(resources, { initialEntries: ["/posts"] });
    await screen.findByText(/1-10 of 12/);
    await user.type(screen.getByLabelText("Search"), "zebra");
    expect(await screen.findByText(/1-1 of 1/)).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(1);
    expect(
      requests.some((r) => r.url.pathname === "/posts" && r.url.searchParams.get("q") === "zebra"),
    ).toBe(true);
  });

  test("filtering by user shows only that user's posts", async () => {
    const user = userEvent.setup();
    const requests = recordRequests();
    renderAdmin(resources, { initialEntries: ["/posts"] });
    await screen.findByText(/1-10 of 12/);
    await user.click(screen.getByRole("button", { name: /add filter/i }));
    await user.click(await screen.findByRole("menuitemcheckbox", { name: "User" }));
    await user.click(await screen.findByRole("combobox", { name: "User" }));
    await user.click(await screen.findByRole("option", { name: "Ervin Howell" }));
    expect(await screen.findByText(/1-4 of 4/)).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(4);
    expect(
      requests.some((r) => r.url.pathname === "/posts" && r.url.searchParams.get("userId") === "2"),
    ).toBe(true);
  });

  test("shows 'no results message' when a search matches nothing", async () => {
    const user = userEvent.setup();
    renderAdmin(resources, { initialEntries: ["/posts"] });
    await screen.findByText(/1-10 of 12/);
    await user.type(screen.getByLabelText("Search"), "nomatchatall");
    expect(await screen.findByText(/No Posts found using the current filters/)).toBeInTheDocument();
  });

  test("shows the empty state when there are no posts", async () => {
    recordRequests((r) => (r.url.pathname === "/posts" ? emptyList : undefined));
    renderAdmin(resources, { initialEntries: ["/posts"] });
    expect(await screen.findByText("No Posts yet.")).toBeInTheDocument();
  });

  test("a 500 shows an error notification", async () => {
    recordRequests((r) =>
      r.url.pathname === "/posts"
        ? { status: 500, headers: CORS_HEADERS, body: "{}" }
        : undefined,
    );
    renderAdmin(resources, { initialEntries: ["/posts"] });
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  test("a missing X-Total-Count shows a notification", async () => {
    recordRequests((r) =>
      r.url.pathname === "/posts"
        ? { status: 200, headers: { ...CORS_HEADERS }, body: "[]" }
        : undefined,
    );
    renderAdmin(resources, { initialEntries: ["/posts"] });
    expect(await screen.findByRole("alert")).toHaveTextContent(/X-Total-Count/);
  });
});

describe("PostEdit", () => {
  test("shows the title, a read-only id and the filled fields", async () => {
    renderAdmin(resources, { initialEntries: ["/posts/1"] });
    expect(await screen.findByText('Post "sunt aut facere repellat"')).toBeInTheDocument();
    expect(await screen.findByDisplayValue("sunt aut facere repellat")).toBeInTheDocument();
    expect(screen.getByLabelText("Id")).toHaveAttribute("readonly");
    expect(screen.getByLabelText("Id")).toHaveValue("1");
    expect(await screen.findByText("Leanne Graham")).toBeInTheDocument();
    expect(screen.getByDisplayValue("body of post 1")).toBeInTheDocument();
  });

  test("Save + Escape sends the PUT and returns to the list", async () => {
    const user = userEvent.setup();
    const requests = recordRequests();
    const { getPathname } = renderAdmin(resources, { initialEntries: ["/posts/1"] });
    const title = await screen.findByDisplayValue("sunt aut facere repellat");
    await user.clear(title);
    await user.type(title, "edited title");
    await user.click(screen.getByRole("button", { name: /save/i }));
    expect(await screen.findByText("Element updated")).toBeInTheDocument();
    // undoable: the PUT goes out only when the notification closes
    expect(requests.some((r) => r.method === "PUT")).toBe(false);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(requests.some((r) => r.method === "PUT")).toBe(true));
    const put = requests.find((r) => r.method === "PUT")!;
    expect(put.url.pathname).toBe("/posts/1");
    expect(JSON.parse(put.body)).toMatchObject({ id: 1, userId: 1, title: "edited title" });
    await waitFor(() => expect(getPathname()).toBe("/posts"));
  });

  test("Undo cancels the update", async () => {
    const user = userEvent.setup();
    const requests = recordRequests();
    renderAdmin(resources, { initialEntries: ["/posts/1"] });
    const title = await screen.findByDisplayValue("sunt aut facere repellat");
    await user.type(title, " more");
    await user.click(screen.getByRole("button", { name: /save/i }));
    await user.click(await screen.findByRole("button", { name: /undo/i }));
    await waitFor(() => expect(screen.queryByText("Element updated")).not.toBeInTheDocument());
    expect(requests.some((r) => r.method === "PUT")).toBe(false);
  });

  test("an unknown id shows 'Element does not exist' and redirects", async () => {
    const { getPathname } = renderAdmin(resources, { initialEntries: ["/posts/999"] });
    expect(await screen.findByText("Element does not exist")).toBeInTheDocument();
    await waitFor(() => expect(getPathname()).toBe("/posts"));
  });
});

describe("PostCreate", () => {
  test("posts the form, notifies and redirects to the list", async () => {
    const user = userEvent.setup();
    const requests = recordRequests();
    const { getPathname } = renderAdmin(resources, { initialEntries: ["/posts/create"] });
    await user.click(await screen.findByRole("combobox", { name: "User" }));
    await user.click(await screen.findByRole("option", { name: "Ervin Howell" }));
    await user.type(screen.getByLabelText("Title"), "my title");
    await user.type(screen.getByLabelText("Body"), "my body");
    await user.click(screen.getByRole("button", { name: /save/i }));
    expect(await screen.findByText("Element created")).toBeInTheDocument();
    const post = requests.find((r) => r.method === "POST")!;
    expect(post.url.pathname).toBe("/posts");
    expect(JSON.parse(post.body)).toEqual({ userId: 2, title: "my title", body: "my body" });
    await waitFor(() => expect(getPathname()).toBe("/posts"));
  });
});
