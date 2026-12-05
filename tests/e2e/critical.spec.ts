import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const publicJourneys = [
  "/",
  "/pricing",
  "/account/login",
  "/account/signup",
  "/bams-scholar",
  "/diagnosis-hub",
  "/mcq-practice/charaka/test-1",
  "/e-books",
];

for (const route of publicJourneys) {
  test(`${route} has no serious accessibility or runtime failures`, async ({ page }) => {
    const failures: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") failures.push(message.text());
    });
    page.on("pageerror", (error) => failures.push(error.message));
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBeLessThan(400);
    await expect(page.locator("#main-content")).toBeVisible();
    await expect(page.locator("main")).toHaveCount(1);
    expect(await response?.headerValue("x-content-type-options")).toBe("nosniff");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact || ""))).toEqual([]);
    expect(failures).toEqual([]);
  });
}

test("search returns a valid learning destination", async ({ page }, testInfo) => {
  test.skip((testInfo.project.use.viewport?.width ?? 0) !== 1280, "Canonical functional viewport.");
  await page.goto("/");
  await page.getByRole("textbox", { name: /search/i }).fill("Charaka");
  const result = page.getByRole("link", { name: /Charaka Samhita/i }).first();
  await expect(result).toBeVisible();
  await result.click();
  await expect(page).toHaveURL(/charaka/);
});

test("shared quiz player completes and persists guest result", async ({ page }, testInfo) => {
  test.skip((testInfo.project.use.viewport?.width ?? 0) !== 1280, "Canonical functional viewport.");
  await page.goto("/mcq-practice/charaka/test-1");
  for (let question = 0; question < 20; question += 1) {
    await page.locator("button").filter({ has: page.locator("span[lang='hi']") }).first().click();
    await page.getByRole("button", { name: question === 19 ? "Finish Test" : "Next Question" }).click();
  }
  await expect(page.getByRole("heading", { name: "Test Complete" })).toBeVisible();
  const stored = await page.evaluate(() => localStorage.getItem("atreya_guest_progress_v1"));
  expect(stored).toContain("quiz:charaka-test-1");
});

test("rights-suspended resources cannot expose download links", async ({ page }, testInfo) => {
  test.skip((testInfo.project.use.viewport?.width ?? 0) !== 1280, "Canonical security viewport.");
  for (const route of ["/e-books", "/bams-hub/notes", "/bams-hub/papers", "/bams-hub/practical"]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { name: /under rights review/i })).toBeVisible();
    await expect(page.locator('a[href^="/api/pro-content/"]')).toHaveCount(0);
  }
});

test("diagnosis hub filters evidence-backed topics without rendering every result", async ({ page }, testInfo) => {
  test.skip((testInfo.project.use.viewport?.width ?? 0) !== 1280, "Canonical functional viewport.");
  await page.goto("/diagnosis-hub");
  await expect(page.getByRole("heading", { name: "Evidence-backed clinical topics" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Show 6 more topics/ })).toBeVisible();
  await page.locator("select").nth(0).selectOption("fever");
  await page.locator("select").nth(1).selectOption("sym-high-fever-body-ache-rash");
  await expect(page.getByRole("heading", { name: "Dengue", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Malaria", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Clinical Evidence & References" }).click();
  await expect(page.getByRole("link", { name: "Read source" })).toHaveAttribute(
    "href",
    "https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue",
  );
});

test("signup personalizes one account for three learning audiences", async ({ page }, testInfo) => {
  test.skip((testInfo.project.use.viewport?.width ?? 0) !== 1280, "Canonical functional viewport.");
  await page.goto("/account/signup");

  const paths = [
    ["Doctors & interns", "Create Clinical learner Account"],
    ["BAMS & AIAPGET learners", "Create Exam learner Account"],
    ["Ayurveda explorers", "Create Ayurveda explorer Account"],
  ] as const;

  for (const [path, buttonName] of paths) {
    await page.getByRole("button", { name: new RegExp(path) }).click();
    await expect(page.getByRole("button", { name: buttonName })).toBeVisible();
  }

  await expect(page.getByText(/does not verify medical credentials/i)).toBeVisible();
});

test("mobile navigation exposes and restores accessible state", async ({ page }, testInfo) => {
  test.skip((testInfo.project.use.viewport?.width ?? 1280) >= 1100, "Desktop navigation is visible.");
  await page.goto("/");
  const trigger = page.locator('button[aria-controls="mobile-navigation"]');
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: "Upgrade to Pro" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeFocused();
});

test("theme snapshots retain stable landing structure", async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  test.skip((testInfo.project.use.viewport?.width ?? 0) !== 1280, "One canonical visual viewport.");
  for (const theme of ["light", "dark", "batman"]) {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate((value) => localStorage.setItem("theme", value), theme);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page).toHaveScreenshot(`landing-${theme}.png`, {
      fullPage: true,
      animations: "disabled",
      maxDiffPixelRatio: 0.01,
      timeout: 15_000,
    });
  }
});
