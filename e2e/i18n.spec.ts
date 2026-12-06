import { expect, loggedIn, test } from "./fixtures";

test.use({ storageState: loggedIn });

test("switches the language to Finnish and remembers it", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Welcome to the administration")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await page.getByRole("button", { name: "English" }).click();
  await page.getByRole("menuitem", { name: "Suomi" }).click();
  await expect(page.getByText("Tervetuloa hallintapaneeliin")).toBeVisible();
  await expect(page.getByRole("link", { name: "Käyttäjät" }).first()).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "fi");

  await page.reload();
  await expect(page.getByText("Tervetuloa hallintapaneeliin")).toBeVisible();
});

test("react-admin's built-in labels are Finnish too", async ({ page }) => {
  await page.goto("/#/posts");
  await page.getByRole("button", { name: "English" }).click();
  await page.getByRole("menuitem", { name: "Suomi" }).click();
  await expect(page.getByRole("button", { name: "Vie" })).toBeVisible();
  await expect(page.getByText(/1-10 \/ 12/)).toBeVisible();
});
