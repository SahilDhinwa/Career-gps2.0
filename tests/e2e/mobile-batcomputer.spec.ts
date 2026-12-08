import { expect, test } from "@playwright/test";

const profile = { uid: "synthetic-navbar-account", email: null, displayName: "Synthetic Test Account", photoURL: null };

test("administrators can open Batcomputer directly from the mobile navbar", async ({ page }, testInfo) => {
  test.skip(![320, 375, 768].includes(testInfo.project.use.viewport?.width ?? 0));
  test.setTimeout(60_000);
  await page.route("**/api/auth/me", (route) => route.fulfill({ json: { authenticated: true, profile, role: "admin" } }));
  await page.route("**/api/admin/session", (route) => route.fulfill({ json: { authenticated: true, admin: true } }));
  await page.route("**/api/admin/users", (route) => route.fulfill({ json: { users: [], nextCursor: null } }));

  await page.goto("/");
  const navbar = page.getByRole("navigation", { name: "Main navigation" });
  const shortcut = navbar.getByRole("link", { name: "Batcomputer", exact: true });
  await expect(shortcut).toBeVisible();
  await expect(shortcut).toHaveAttribute("href", "/admin");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);

  await navbar.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(page.locator("#mobile-navigation").getByRole("link", { name: "Batcomputer" })).toBeVisible();
  await navbar.getByRole("button", { name: "Close navigation menu" }).click();
  await shortcut.click();
  await expect(page).toHaveURL(/\/admin$/, { timeout: 20_000 });
  await expect(shortcut).toHaveAttribute("aria-current", "page");
});

test("ordinary accounts and signed-out visitors do not see Batcomputer shortcuts", async ({ page }, testInfo) => {
  test.skip(testInfo.project.use.viewport?.width !== 375);
  test.setTimeout(60_000);
  let signedIn = false;
  await page.route("**/api/auth/me", (route) => route.fulfill({
    json: signedIn ? { authenticated: true, profile, role: "user" } : { authenticated: false },
  }));

  await page.goto("/");
  const navbar = page.getByRole("navigation", { name: "Main navigation" });
  const menu = page.locator("#mobile-navigation");
  await navbar.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(menu.getByRole("link", { name: "Login to Account" })).toBeVisible();
  await expect(navbar.getByRole("link", { name: "Batcomputer" })).toHaveCount(0);

  signedIn = true;
  await page.reload();
  await navbar.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(menu.getByRole("link", { name: "View My Profile" })).toBeVisible();
  await expect(navbar.getByRole("link", { name: "Batcomputer" })).toHaveCount(0);
});
