import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("a beginner can adapt a sample day activity before saving it to the planner", async ({ page }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  test.setTimeout(60_000);
  await page.route("**/api/events", (route) => route.fulfill({ status: 202, json: { accepted: true } }));
  await page.goto("/atreya");
  await expect(page.getByRole("heading", { name: "Ayurveda for everyday life" })).toBeVisible();
  await page.getByRole("link", { name: "Explore a sample day", exact: true }).click();
  await page.getByRole("radio", { name: "Midday", exact: true }).check();
  await expect(page.getByRole("heading", { name: "Make time for a meal break" })).toBeVisible();
  await page.getByRole("link", { name: "Try this in my planner" }).click();
  await expect(page).toHaveURL(/\/dinacharya\?example=midday#add-activity$/);
  await expect(page.getByLabel("Activity name")).toHaveValue("Make time for a meal break");
  await expect(page.getByLabel("Start time")).toHaveValue("12:30");
  await expect(page.getByLabel("Time of day")).toHaveValue("daywork");
  const saved = () => page.evaluate(() => localStorage.getItem("atreya-routine-v1") ?? "");
  expect(await saved()).not.toContain("Make time for a meal break");
  await page.getByLabel("Activity name").fill("Lunch between lectures");
  await page.getByRole("button", { name: "Add to plan" }).click();
  await expect(page.getByText("Lunch between lectures added.")).toBeVisible();
  await expect(page).toHaveURL(/\/dinacharya#add-activity$/);
  await expect(page.getByLabel("Activity name")).toHaveValue("");
  expect(await saved()).toContain("Lunch between lectures");

  await page.goto("/dinacharya?example=evening#add-activity");
  await expect(page.getByLabel("Activity name")).toHaveValue("Get one thing ready for tomorrow");
  await page.getByRole("button", { name: "Clear example" }).click();
  await expect(page.getByLabel("Activity name")).toHaveValue("");
  expect(await saved()).not.toContain("Get one thing ready for tomorrow");
  await page.goto("/dinacharya?example=unknown#add-activity");
  await expect(page.getByLabel("Activity name")).toHaveValue("");
  await expect(page.getByRole("button", { name: "Clear example" })).toHaveCount(0);
});

test("the old address opens one usable planner with the saved checklist and activities", async ({ page }, testInfo) => {
  test.skip(![320, 375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  test.setTimeout(60_000);
  await page.addInitScript(() => {
    const utcDate = new Date().toISOString().slice(0, 10);
    localStorage.setItem(`atreya-dinacharya-${utcDate}`, JSON.stringify(["brahma-muhurta"]));
    localStorage.setItem("atreya-neu-permanent-tasks", JSON.stringify([{
      id: "old-rounds", title: "Morning rounds", category: "dinacharya", startTime: "08:00", durationHrs: 1,
    }]));
  });
  await page.goto("/dincharya?from=bookmark");
  // The development indicator sits on top of the mobile Today tab.
  await page.addStyleTag({ content: "nextjs-portal { display: none }" });
  await expect(page).toHaveURL(/\/dinacharya\?from=bookmark$/);
  await expect(page.getByRole("heading", { name: "Dinacharya planner" })).toBeVisible();
  const wake = page.getByRole("checkbox", { name: /Wake before dawn/ });
  await expect(wake).toBeChecked();
  await expect(page.getByRole("checkbox", { name: /Morning rounds/ })).toBeVisible();
  const jump = page.getByRole("navigation", { name: "Dinacharya sections" });
  const today = jump.getByRole("link", { name: "Today", exact: true });
  await expect(today).toHaveAttribute("aria-current", "page");
  const progress = page.getByRole("progressbar", { name: "Daily progress" });
  await expect(progress).toHaveAttribute("aria-valuenow", "8");
  await expect(page.getByRole("region", { name: "Last 7 days" })).toContainText("1 of 7 days with checkmarks");
  if ((page.viewportSize()?.width ?? 0) < 1024) {
    await expect(jump).toHaveCSS("position", "fixed");
    expect(Math.round((await jump.boundingBox())!.y + (await jump.boundingBox())!.height)).toBe(page.viewportSize()!.height);
  }
  await jump.getByRole("link", { name: "Plan", exact: true }).click();
  await expect(wake).toHaveCount(0);
  await expect(jump.getByRole("link", { name: "Plan", exact: true })).toHaveAttribute("aria-current", "page");
  await page.getByLabel("Activity name").fill("Review lecture notes");
  await page.getByLabel("Start time").fill("16:00");
  await page.getByLabel("Duration (minutes)").fill("45");
  await page.getByRole("button", { name: "Add to plan" }).click();
  await expect(page.getByText("Review lecture notes added.")).toBeVisible();
  await today.click();
  await page.getByRole("button", { name: "Daytime", exact: true }).click();
  await expect(wake).toHaveCount(0);
  const lecture = page.getByRole("checkbox", { name: /Review lecture notes/ });
  await lecture.check();
  await expect(progress).toHaveAttribute("aria-valuenow", "15");
  await page.getByRole("checkbox", { name: "Show daily activities only" }).check();
  await expect(lecture).toHaveCount(0);
  await page.getByRole("checkbox", { name: "Show daily activities only" }).uncheck();
  await page.getByRole("button", { name: "Edit Review lecture notes" }).click();
  await expect(page.getByLabel("Activity name")).toBeFocused();
  await page.getByLabel("Repeats").selectOption("daily");
  await page.getByRole("button", { name: "Save changes" }).click();

  await page.reload();
  await page.addStyleTag({ content: "nextjs-portal { display: none }" });
  await expect(page.getByRole("heading", { name: "Add an activity" })).toBeVisible();
  await today.click();
  await expect(lecture).toBeChecked();
  await expect(lecture).toHaveAccessibleName(/Every day/);
  await jump.getByRole("link", { name: "Reminders" }).click();
  await page.getByRole("button", { name: "Send a test reminder" }).click();
  await expect(page.getByText("This is a test reminder from your daily plan.")).toBeVisible();
  await jump.getByRole("link", { name: "Guide", exact: true }).click();
  await expect(page.getByText(/period · .* local time/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Read the BAMS Dinacharya notes" })).toHaveAttribute("href", "/short-notes/swasth-vritta/paper-1/chapter-2");

  await page.goBack();
  await expect(page.getByRole("heading", { name: "Reminders" })).toBeVisible();
  await today.click();
  await page.getByRole("button", { name: "Reset today’s checkmarks" }).click();
  await page.getByRole("button", { name: "Clear checkmarks" }).click();
  await expect(wake).not.toBeChecked();
  await expect(lecture).not.toBeChecked();
  await expect(progress).toHaveAttribute("aria-valuenow", "0");
  await page.getByRole("button", { name: "Remove Review lecture notes" }).click();
  await page.reload();
  await expect(lecture).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  const report = await new AxeBuilder({ page }).analyze();
  expect(report.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
});

test("signed-out visitors get the public review gate and never see admin previews", async ({ page }, testInfo) => {
  test.skip(testInfo.project.use.viewport?.width !== 1280);
  await page.goto("/atreya/daily-regimen");
  await expect(page.getByRole("heading", { name: "Module under clinical review" })).toBeVisible();
  await expect(page.getByText("Pending clinical review. For editorial review only.")).toHaveCount(0);
  await page.goto("/admin/explore");
  await expect(page.getByRole("heading", { name: "This learning resource is unavailable" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Site explorer" })).toHaveCount(0);
});
