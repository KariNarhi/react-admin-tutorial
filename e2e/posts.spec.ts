import { API_URL } from "../src/test/fakeApi";
import { expect, loggedIn, test } from "./fixtures";

test.use({ storageState: loggedIn });

const isApi = (method: string, path: string) => (r: { method(): string; url(): string }) =>
  r.method() === method && new URL(r.url()).pathname === path;

test("lists posts with pagination and user names", async ({ page }) => {
  await page.goto("/#/posts");
  await expect(page.getByText(/1-10 of 12/)).toBeVisible();
  const rows = page.locator("table tbody tr");
  await expect(rows).toHaveCount(10);
  await expect(rows.first()).toContainText("Leanne Graham");
  await page.getByRole("button", { name: /go to page 2/i }).click();
  await expect(page.getByText(/11-12 of 12/)).toBeVisible();
  await expect(rows).toHaveCount(2);
});

test("searches posts", async ({ page }) => {
  await page.goto("/#/posts");
  await page.getByLabel("Search").fill("zebra");
  await expect(page.getByText(/1-1 of 1/)).toBeVisible();
  await expect(page.locator("table tbody tr")).toHaveCount(1);
  await expect(page.locator("table tbody tr")).toContainText("zebra crossing ahead");
});

test("filters posts by user", async ({ page }) => {
  await page.goto("/#/posts");
  await page.getByRole("button", { name: "Add filter" }).click();
  await page.getByRole("menuitemcheckbox", { name: "User" }).click();
  await page.getByRole("combobox", { name: "User" }).click();
  await page.getByRole("option", { name: "Ervin Howell" }).click();
  await expect(page.getByText(/1-4 of 4/)).toBeVisible();
  await expect(page.locator("table tbody tr")).toHaveCount(4);
});

test("edits a post: PUT after the undo window, then back to the list", async ({ page }) => {
  await page.goto("/#/posts/1");
  const title = page.getByLabel("Title");
  await expect(title).toHaveValue("sunt aut facere repellat");
  await title.fill("edited title");
  const put = page.waitForRequest(isApi("PUT", "/posts/1"));
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Element updated")).toBeVisible();
  await page.keyboard.press("Escape");
  const request = await put;
  expect(request.postDataJSON()).toMatchObject({ id: 1, userId: 1, title: "edited title" });
  await expect(page).toHaveURL(/#\/posts$/);
});

test("creates a post and returns to the list", async ({ page }) => {
  await page.goto("/#/posts/create");
  await page.getByRole("combobox", { name: "User" }).click();
  await page.getByRole("option", { name: "Ervin Howell" }).click();
  await page.getByLabel("Title").fill("my title");
  await page.getByLabel("Body").fill("my body");
  const post = page.waitForRequest(isApi("POST", "/posts"));
  await page.getByRole("button", { name: "Save" }).click();
  expect((await post).postDataJSON()).toEqual({ userId: 2, title: "my title", body: "my body" });
  await expect(page.getByText("Element created")).toBeVisible();
  await expect(page).toHaveURL(/#\/posts$/);
});

test("only the fake API is contacted", async ({ page, api }) => {
  await page.goto("/#/posts");
  await expect(page.getByText(/1-10 of 12/)).toBeVisible();
  expect(api.length).toBeGreaterThan(0);
  expect(api.every((r) => r.url().startsWith(API_URL))).toBe(true);
});

test.describe("small screen", () => {
  test.use({ viewport: { width: 375, height: 700 } });

  test("renders a SimpleList and a tap opens the edit page", async ({ page }) => {
    await page.goto("/#/posts");
    await expect(page.locator("table")).toHaveCount(0);
    await page.getByText("qui est esse").click();
    await expect(page).toHaveURL(/#\/posts\/2$/);
    await expect(page.getByLabel("Title")).toHaveValue("qui est esse");
  });
});
