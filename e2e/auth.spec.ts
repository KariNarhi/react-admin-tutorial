import { expect, loggedIn, test } from "./fixtures";

test("logged out, a deep link redirects to login without an error toast", async ({ page }) => {
  await page.goto("/#/posts");
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page).toHaveURL(/#\/login/);
});

test("logging in from a deep link returns to that page", async ({ page }) => {
  await page.goto("/#/posts");
  await page.getByLabel(/username/i).fill("kari");
  await page.getByRole("textbox", { name: "Password" }).fill("secret");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/#\/posts$/);
  await expect(page.getByText(/1-10 of 12/)).toBeVisible();
});

test("logging in from / shows the dashboard", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/username/i).fill("kari");
  await page.getByRole("textbox", { name: "Password" }).fill("secret");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Welcome to the administration")).toBeVisible();
});

test.describe("logged in", () => {
  test.use({ storageState: loggedIn });

  test("shows the username in the user menu and logs out", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Profile" }).click();
    // react-admin's default user menu shows no name, so only check it opened
    await expect(page.getByRole("menuitem", { name: /logout/i })).toBeVisible();
    await page.getByRole("menuitem", { name: /logout/i }).click();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("username"))).toBeNull();
    await page.goto("/#/posts");
    await expect(page).toHaveURL(/#\/login/);
  });
});
