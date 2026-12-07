import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the old address opens one usable planner with the saved checklist and activities", async ({ page }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  await page.addInitScript(() => {
    const utcDate = new Date().toISOString().slice(0, 10);
    localStorage.setItem(`atreya-dinacharya-${utcDate}`, JSON.stringify(["brahma-muhurta"]));
    localStorage.setItem("atreya-neu-permanent-tasks", JSON.stringify([{
      id: "old-rounds", title: "Morning rounds", category: "dinacharya", startTime: "08:00", durationHrs: 1,
    }]));
  });
  await page.goto("/dincharya?from=bookmark");
  await expect(page).toHaveURL(/\/dinacharya\?from=bookmark$/);
  await expect(page.getByRole("heading", { name: "Dinacharya planner" })).toBeVisible();
  const wake = page.getByRole("checkbox", { name: /Wake before dawn/ });
  await expect(wake).toBeChecked();
  await expect(page.getByRole("checkbox", { name: /Morning rounds/ })).toBeVisible();
  const jump = page.getByRole("navigation", { name: "Dinacharya sections" });
  await jump.getByRole("link", { name: "Add activity" }).click();
  await page.getByLabel("Activity name").fill("Review lecture notes");
  await page.getByLabel("Start time").fill("16:00");
  await page.getByLabel("Duration (minutes)").fill("45");
  await page.getByRole("button", { name: "Add to plan" }).click();
  await expect(page.getByText("Review lecture notes added.")).toBeVisible();
  await jump.getByRole("link", { name: "Today’s plan" }).click();
  await page.getByRole("button", { name: "Daytime", exact: true }).click();
  await expect(wake).toHaveCount(0);
  const lecture = page.getByRole("checkbox", { name: /Review lecture notes/ });
  await lecture.check();
  await page.getByRole("checkbox", { name: "Show daily activities only" }).check();
  await expect(lecture).toHaveCount(0);
  await page.getByRole("checkbox", { name: "Show daily activities only" }).uncheck();
  await page.getByRole("button", { name: "Edit Review lecture notes" }).click();
  await page.getByLabel("Repeats").selectOption("daily");
  await page.getByRole("button", { name: "Save changes" }).click();

  await page.reload();
  await expect(lecture).toBeChecked();
  await expect(lecture).toHaveAccessibleName(/Every day/);
  await jump.getByRole("link", { name: "Reminders" }).click();
  await page.getByRole("button", { name: "Send a test reminder" }).click();
  await expect(page.getByText("This is a test reminder from your daily plan.")).toBeVisible();
  await jump.getByRole("link", { name: "Study guide" }).click();
  await expect(page.getByText(/period · .* local time/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Read the BAMS Dinacharya notes" })).toHaveAttribute("href", "/short-notes/swasth-vritta/paper-1/chapter-2");

  await page.getByRole("button", { name: "Reset today’s checkmarks" }).click();
  await page.getByRole("button", { name: "Clear checkmarks" }).click();
  await expect(wake).not.toBeChecked();
  await expect(lecture).not.toBeChecked();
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
