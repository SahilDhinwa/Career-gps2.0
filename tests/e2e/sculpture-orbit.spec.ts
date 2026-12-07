import { expect, test } from "@playwright/test";

test.use({ hasTouch: true, isMobile: true, reducedMotion: "no-preference" });

test("the mobile orbit moves, pauses, and allows the feature card to be tapped", async ({ page }, testInfo) => {
  test.skip(![320, 375, 768].includes(testInfo.project.use.viewport?.width ?? 0));
  test.setTimeout(60_000);
  await page.goto("/");

  const features = page.getByRole("navigation", { name: "Study features" });
  const scholarHub = features.getByRole("link", { name: /BAMS Scholar Hub/ });
  await expect(scholarHub).toHaveAttribute("style", /translate3d/);
  const startingPosition = await scholarHub.evaluate((card) => card.style.transform);
  await expect.poll(() => scholarHub.evaluate((card) => card.style.transform)).not.toBe(startingPosition);

  const sculpture = page.getByRole("img", { name: /Sculpture bust/ });
  const depth = await features.evaluate((nav) => {
    const cards = Array.from(nav.querySelectorAll("a"));
    return {
      containerLayer: getComputedStyle(nav).zIndex,
      near: cards.find((card) => card.style.zIndex === "30")?.getBoundingClientRect().y,
      far: cards.find((card) => card.style.zIndex === "10")?.getBoundingClientRect().y,
    };
  });
  const bust = (await sculpture.boundingBox())!;
  expect(depth.containerLayer).toBe("auto");
  expect(depth.far).toBeDefined();
  expect(depth.near).toBeDefined();
  expect(depth.far!).toBeLessThan(depth.near!);
  expect(depth.far!).toBeLessThan(bust.y + bust.height * 0.8);

  const pause = page.getByRole("button", { name: "Pause card orbit" });
  await pause.tap();
  await expect(page.getByRole("button", { name: "Resume card orbit" })).toBeVisible();
  await expect.poll(async () => {
    const before = await scholarHub.evaluate((card) => card.style.transform);
    return scholarHub.evaluate(async (card) => {
      await new Promise((resolve) => setTimeout(resolve, 180));
      return card.style.transform;
    }).then((after) => before === after);
  }).toBe(true);

  for (const card of await features.getByRole("link").all()) {
    const bounds = await card.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
  await scholarHub.tap();
  await expect(page).toHaveURL(/\/bams-scholar$/, { timeout: 20_000 });
});

test("mobile visitors who prefer reduced motion can use the static feature cards", async ({ page }, testInfo) => {
  test.skip(testInfo.project.use.viewport?.width !== 375);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const features = page.getByRole("navigation", { name: "Study features" });
  const cards = features.getByRole("link");
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).not.toHaveAttribute("style", /translate3d/);
  await expect(page.getByRole("button", { name: "Pause card orbit" })).toBeHidden();
  await cards.last().tap();
  await expect(page).toHaveURL(/\/mcq-practice$/);
});
