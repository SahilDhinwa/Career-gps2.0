import { expect, test } from "@playwright/test";

test("the public simulator offers all six topics, both perspectives and source links", async ({ page }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  test.setTimeout(60_000);
  await page.route(/\/api\/(events|track-visitor)(\?|$)/, (route) => route.fulfill({ status: 202, json: { accepted: true } }));
  await page.goto("/interactive-topics");
  await page.getByRole("link", { name: /Interactive Bio-Twin Simulator/ }).click();
  await expect(page).toHaveURL(/\/interactive-topics\/bio-simulator$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Interactive Bio-Twin Simulator" })).toBeVisible();

  const topics = page.getByRole("group", { name: "Choose a body region" });
  const perspectives = page.getByRole("group", { name: "Compare perspectives" });
  const modern = perspectives.getByRole("button", { name: "Modern habits" });
  const ayurvedic = perspectives.getByRole("button", { name: "Ayurvedic routine" });
  await expect(topics.getByRole("button")).toHaveCount(6);
  await expect(ayurvedic).toHaveAttribute("aria-pressed", "true");

  for (const [topic, classical, evidence] of [
    ["Master Circadian Clock", /Waking during Brahma Muhurta/, /Snoozing the alarm/],
    ["Nasal and Oral Care", /Nasya with Anu Taila/, /Dry air, dust and mouthrinse/],
    ["Eyes, Scalp and Bathing", /Different water temperatures/, /A very hot shower/],
    ["Digestion and Metabolic Fire", /Usha Jalapana and Anupana/, /Iced water or cold brew/],
    ["Cardiopulmonary and Muscle Reserve", /Ardhashakti and Udvartana/, /High-intensity exercise/],
    ["Foot Massage and Sleep", /Padabhyanga/, /Late meals and evening screen use/],
  ] as const) {
    await topics.getByRole("button", { name: new RegExp(topic) }).click();
    await expect(page.getByRole("heading", { level: 2, name: new RegExp(topic) })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: classical })).toBeVisible();
    await modern.click();
    await expect(modern).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("heading", { level: 3, name: evidence })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Sources", exact: true })).toBeVisible();
    await ayurvedic.click();
  }

  await page.getByRole("button", { name: /Next Organ.*Master Circadian Clock/ }).click();
  await expect(topics.getByRole("button", { name: /Master Circadian Clock/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Previous Organ" }).click();
  await expect(topics.getByRole("button", { name: /Foot Massage and Sleep/ })).toHaveAttribute("aria-pressed", "true");
  const map = page.getByRole("group", { name: "Interactive body map" });
  await map.getByRole("button", { name: "Nasal and Oral Care" }).press("Enter");
  await expect(topics.getByRole("button", { name: /Nasal and Oral Care/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "ADA · Oil pulling" })).toHaveAttribute("href", "https://www.mouthhealthy.org/all-topics-a-z/oil-pulling");
  await map.getByRole("button", { name: "Foot Massage and Sleep" }).click();
  await expect(topics.getByRole("button", { name: /Foot Massage and Sleep/ })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()?.width);
  await page.getByRole("link", { name: "Interactive Topics", exact: true }).click();
  await expect(page).toHaveURL(/\/interactive-topics$/);
});
