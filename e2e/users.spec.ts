import { expect, loggedIn, test } from "./fixtures";

test.use({ storageState: loggedIn });

test("lists users with mailto and website links", async ({ page }) => {
  await page.goto("/#/users");
  const rows = page.locator("table tbody tr");
  await expect(rows).toHaveCount(3);
  await expect(rows.first()).toContainText("Leanne Graham");
  await expect(page.getByRole("link", { name: "Sincere@april.biz" })).toHaveAttribute(
    "href",
    "mailto:Sincere@april.biz",
  );
  // assert attributes only; never navigate away to the external site
  const site = page.getByRole("link", { name: "hildegard.org" });
  await expect(site).toHaveAttribute("href", "https://hildegard.org");
  await expect(site).toHaveAttribute("target", "_blank");
  await expect(site).toHaveAttribute("rel", "noopener");
});
