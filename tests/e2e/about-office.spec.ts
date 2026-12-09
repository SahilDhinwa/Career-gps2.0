import { expect, test } from "@playwright/test";
import { MERCHANT_INFO } from "../../lib/legal/merchant";

test("About adapts to the viewport and office directions are available across the site", async ({ page }, testInfo) => {
  test.skip(![320, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  test.setTimeout(60_000);
  await page.goto("/about");
  const main = page.getByRole("main");
  const heading = main.getByRole("heading", { name: "About ATREYA Med" });
  const art = main.getByRole("img", { name: /Botanical sketches/ });
  await expect(heading).toBeVisible();
  await expect.poll(() => art.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const headingBox = (await heading.boundingBox())!;
  const artBox = (await art.boundingBox())!;
  if (page.viewportSize()!.width >= 1024) expect(artBox.x).toBeGreaterThan(headingBox.x + headingBox.width);
  else expect(artBox.y).toBeGreaterThan(headingBox.y + headingBox.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);

  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: MERCHANT_INFO.fullAddress, exact: true })).toHaveAttribute("href", MERCHANT_INFO.mapsHref);
  await expect(main.getByRole("link", { name: "Get directions on Google Maps" })).toHaveAttribute("href", MERCHANT_INFO.mapsHref);
  await expect(main.getByRole("link", { name: "Get directions on Google Maps" })).toHaveAttribute("target", "_blank");

  await main.getByRole("link", { name: "Contact support" }).click();
  await expect(page).toHaveURL(/\/contact$/, { timeout: 20_000 });
  await expect(main.getByRole("link", { name: "Get directions on Google Maps" })).toHaveAttribute("href", MERCHANT_INFO.mapsHref);
});
