import { screen, within } from "@testing-library/react";
import { Resource } from "react-admin";
import { describe, expect, test } from "vitest";
import { UserList } from "./users";
import { CORS_HEADERS } from "./test/fakeApi";
import { recordRequests } from "./test/recorder";
import { renderAdmin } from "./test/renderAdmin";

const resources = <Resource name="users" list={UserList} />;

const table = () => document.querySelector("table") as HTMLElement;

describe("UserList", () => {
  test("shows the columns and 3 rows", async () => {
    renderAdmin(resources, { initialEntries: ["/users"] });
    expect(await screen.findByText("Leanne Graham")).toBeInTheDocument();
    const t = within(table());
    for (const header of ["Id", "Name", "Email", "Phone", "Website"]) {
      expect(t.getByText(header)).toBeInTheDocument();
    }
    // the nested company column header label comes from react-admin
    const headers = t.getAllByRole("columnheader").map((h) => h.textContent);
    expect(headers.some((h) => /company/i.test(h ?? ""))).toBe(true);
    expect(t.getAllByRole("row")).toHaveLength(4);
    expect(t.getByText("Romaguera-Crona")).toBeInTheDocument();
  });

  test("renders emails as mailto links", async () => {
    renderAdmin(resources, { initialEntries: ["/users"] });
    const link = await screen.findByRole("link", { name: "Sincere@april.biz" });
    expect(link).toHaveAttribute("href", "mailto:Sincere@april.biz");
  });

  test("renders websites as https links opening in a new tab", async () => {
    renderAdmin(resources, { initialEntries: ["/users"] });
    const link = await screen.findByRole("link", { name: "hildegard.org" });
    expect(link).toHaveAttribute("href", "https://hildegard.org");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener");
  });

  test("shows the empty state without a create button", async () => {
    recordRequests(() => ({
      status: 200,
      headers: { ...CORS_HEADERS, "X-Total-Count": "0" },
      body: "[]",
    }));
    renderAdmin(resources, { initialEntries: ["/users"] });
    expect(await screen.findByText("No Users yet.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /create/i })).not.toBeInTheDocument();
  });
});
