import { screen, within } from "@testing-library/react";
import { Resource } from "react-admin";
import { describe, expect, it } from "vitest";
import Dashboard from "./Dashboard";
import { posts, users } from "./test/fixtures";
import { renderAdmin } from "./test/renderAdmin";

describe("Dashboard", () => {
  it("summarizes users and posts", async () => {
    renderAdmin(
      [<Resource key="posts" name="posts" />, <Resource key="users" name="users" />],
      { dashboard: Dashboard },
    );
    expect(await screen.findByText("Welcome to the administration")).toBeInTheDocument();

    // totals and the average, from the fake API's X-Total-Count
    const usersCard = (await screen.findByText("Users")).closest("a") as HTMLElement;
    expect(await within(usersCard).findByText(String(users.length))).toBeInTheDocument();
    const postsCard = screen.getByText("Posts").closest("a") as HTMLElement;
    expect(await within(postsCard).findByText(String(posts.length))).toBeInTheDocument();
    expect(await screen.findByText("4.0")).toBeInTheDocument();

    // posts by user: each of the 3 users wrote 4 posts
    const byUser = screen.getByText("Posts by user").closest(".MuiCard-root") as HTMLElement;
    expect(await within(byUser).findByText("Leanne Graham")).toBeInTheDocument();
    expect(within(byUser).getAllByText("4")).toHaveLength(3);

    // latest posts: newest first
    const latest = screen.getByText("Latest posts").closest(".MuiCard-root") as HTMLElement;
    expect(await within(latest).findByText(posts[posts.length - 1]!.title)).toBeInTheDocument();
  });
});
