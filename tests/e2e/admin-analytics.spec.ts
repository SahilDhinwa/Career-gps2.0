import { expect, test } from "@playwright/test";

test("Batcomputer displays analytics with retired IP metrics and pending totals", async ({ page }, testInfo) => {
  test.skip(testInfo.project.use.viewport?.width !== 1280, "Canonical desktop functional viewport.");
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.route("**/api/admin/session", (route) => route.fulfill({
    json: { authenticated: true, admin: true },
  }));
  await page.route("**/api/admin/users", (route) => route.fulfill({
    json: { users: [], nextCursor: null },
  }));
  await page.route("**/api/admin/analytics/migrate", (route) => route.fulfill({
    json: { success: true, migrationComplete: false, trackingPaused: false, migrationInProgress: false, summary: null, recentAudits: [] },
  }));

  let aggregated = false;
  await page.route(/\/api\/admin\/analytics$/, (route) => route.fulfill({
    json: {
      source: aggregated ? "aggregated" : "pending_migration",
      schemaVersion: 1,
      totalViews: aggregated ? 42 : 0,
      uniqueVisitors: aggregated ? 7 : 0,
      uniqueIPs: null,
      updatedAt: null,
      daily: [{ date: "2026-12-05", totalVisits: 6, uniqueVisitors: 2 }],
      recent: [{ id: "visitor-1", name: "Example visitor", ip: "Not retained", visits: 3, time: null }],
      ayurvedaBasics: { days: 14, starts: 19, completions: 12, signups: 4, interest: 9, campaign: { starts: 11, completions: 8, signups: 3, interest: 6 } },
    },
  }));

  await page.goto("/admin");
  await page.getByRole("button", { name: "Analytics Node" }).click();
  await expect(page.getByText("Migration Pending", { exact: true })).toBeVisible();
  await expect(page.getByText("Totals and daily activity will be available after historical migration.", { exact: false })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Example visitor" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "IP Address" })).toHaveCount(0);
  await expect(page.getByText(/Daily Activity/)).toHaveCount(0);
  const lessonAnalytics = page.getByRole("region", { name: "Ayurveda Basics" });
  const overallCounts = lessonAnalytics.locator(":scope > dl");
  await expect(overallCounts.getByText("Lesson starts")).toBeVisible();
  await expect(overallCounts.getByText("19", { exact: true })).toBeVisible();
  await expect(overallCounts.getByText("Quiz completions")).toBeVisible();
  await expect(overallCounts.getByText("12", { exact: true })).toBeVisible();
  await expect(overallCounts.getByText("Explorer signups from the lesson")).toBeVisible();
  await expect(overallCounts.getByText("4", { exact: true })).toBeVisible();
  const campaign = lessonAnalytics.getByRole("region", { name: "Dinacharya outreach" });
  await expect(campaign.getByText("Tagged-link visits")).toBeVisible();
  await expect(campaign.getByText("11", { exact: true })).toBeVisible();
  await expect(campaign.getByText("Course interest clicks")).toBeVisible();
  await expect(campaign.getByText("6", { exact: true })).toBeVisible();
  await expect(campaign.getByRole("link", { name: "Tagged lesson link" })).toHaveAttribute("href", "/atreya/ayurveda-basics?campaign=dinacharya-intl");

  aggregated = true;
  await page.getByRole("button", { name: "Refresh Analytics" }).click();
  await expect(page.getByText("Aggregated Counters Active")).toBeVisible();
  await expect(page.getByText("42", { exact: true })).toBeVisible();
  await expect(page.getByText("7", { exact: true })).toBeVisible();
  await expect(page.getByText("2026-12-05", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
