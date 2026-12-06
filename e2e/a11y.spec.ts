import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, loggedIn, test } from "./fixtures";

/**
 * Axe findings that come from react-admin / MUI internals, not from this app's
 * own code or theme. Each is excluded by selector for that element only; no rule
 * is disabled globally. (The old colour-contrast exclusions are gone: the Vice
 * City theme passes in both light and dark.)
 */
const LIBRARY_EXCLUDES: [selector: string, reason: string][] = [
  // UserMenu renders the identity name as text under aria-label="Profile"
  // (label-content-name-mismatch)
  ['button[aria-label="Profile"]', "label-content-name-mismatch: user menu"],
  // react-admin DataTable row checkboxes: aria-label on a span (aria-prohibited-attr)
  // wrapping an unlabelled input (label)
  [".RaDataTable-checkbox", "aria-prohibited-attr + label: row select checkbox"],
];

const scan = async (
  page: Page,
  name: string,
  testInfo: import("@playwright/test").TestInfo,
) => {
  let builder = new AxeBuilder({ page }).withTags([
    "wcag2a",
    "wcag2aa",
    "wcag21a",
    "wcag21aa",
  ]);
  for (const [selector] of LIBRARY_EXCLUDES)
    builder = builder.exclude(selector);
  const results = await builder.analyze();
  await testInfo.attach(`axe-${name}`, {
    body: JSON.stringify(results, null, 2),
    contentType: "application/json",
  });
  const summary = results.violations.map((v) => ({
    rule: v.id,
    targets: v.nodes.map((n) => n.target.join(" ")),
  }));
  expect(summary, "axe violations (full JSON is attached)").toEqual([]);
};

for (const mode of ["light", "dark"] as const) {
  test.describe(mode, () => {
    test.use({ colorScheme: mode });
    test("login page", async ({ page }, testInfo) => {
      await page.goto("/");
      await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
      await scan(page, `login-${mode}`, testInfo);
    });

    test.describe("logged in", () => {
      test.use({ storageState: loggedIn });

      test("dashboard", async ({ page }, testInfo) => {
        await page.goto("/");
        await expect(
          page.getByText("Welcome to the administration"),
        ).toBeVisible();
        await scan(page, `dashboard-${mode}`, testInfo);
      });

      test("posts list (desktop)", async ({ page }, testInfo) => {
        await page.goto("/#/posts");
        await expect(page.getByText(/1-10 of 12/)).toBeVisible();
        await scan(page, `posts-desktop-${mode}`, testInfo);
      });

      test("posts list (375px)", async ({ page }, testInfo) => {
        await page.setViewportSize({ width: 375, height: 700 });
        await page.goto("/#/posts");
        await expect(page.getByText("qui est esse")).toBeVisible();
        await scan(page, `posts-mobile-${mode}`, testInfo);
      });

      test("post edit", async ({ page }, testInfo) => {
        await page.goto("/#/posts/1");
        await expect(page.getByLabel("Title")).toHaveValue(
          "sunt aut facere repellat",
        );
        await scan(page, `post-edit-${mode}`, testInfo);
      });

      test("post create", async ({ page }, testInfo) => {
        await page.goto("/#/posts/create");
        await expect(page.getByLabel("Title")).toBeVisible();
        await scan(page, `post-create-${mode}`, testInfo);
      });

      test("users list", async ({ page }, testInfo) => {
        await page.goto("/#/users");
        await expect(page.getByText("Leanne Graham")).toBeVisible();
        await scan(page, `users-${mode}`, testInfo);
      });
    });
  });
}
