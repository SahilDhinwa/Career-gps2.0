import { expect, test } from "@playwright/test";

const features = [
  ["BAMS Scholar Hub", "/bams-scholar"],
  ["Handwritten Notes", "/short-notes"],
  ["MCQ Practice", "/mcq-practice"],
] as const;

test("ATREYA Med homepage keeps the header, search, and sculpture cards in proportion", async ({ page }, testInfo) => {
  const viewport = testInfo.project.use.viewport;
  test.skip(!viewport || ![320, 768, 1100, 1280, 1440].includes(viewport.width), "Phone, tablet, and desktop layout checkpoints.");
  if (!viewport) return;

  await page.route("**/api/auth/me", (route) => route.fulfill({ json: { authenticated: false } }));
  await page.goto("/");
  const header = page.getByRole("navigation", { name: "Main navigation" });
  const title = page.getByRole("heading", { name: "Study Ayurveda with clarity." });
  const search = page.getByRole("textbox", { name: "Search courses and study topics" });
  const art = page.locator('img[src*="atreya-bust-still"]');
  const cards = page.getByRole("navigation", { name: "Study features" });
  await expect(title).toBeVisible();
  await expect(search).toBeInViewport();
  await expect(art).toBeVisible();
  await expect.poll(() => art.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  for (const [label, href] of features) {
    await expect(cards.getByRole("link", { name: new RegExp(label) })).toHaveAttribute("href", href);
  }

  if (viewport.width >= 1100) {
    await expect(header.getByRole("link", { name: "Ayurveda Global", exact: true })).toBeVisible();
    await expect(header.getByRole("link", { name: "Sign Up", exact: true })).toBeVisible();
    await expect(cards.getByRole("link").first()).toBeInViewport();
    const titleBox = await title.boundingBox();
    const artBox = await art.boundingBox();
    expect((artBox?.x ?? 0) + (artBox?.width ?? 0) / 2).toBeGreaterThan((titleBox?.x ?? 0) + (titleBox?.width ?? 0));
  } else {
    await expect(header.getByRole("button", { name: "Open navigation menu" })).toBeVisible();
    const card = await cards.getByRole("link").first().boundingBox();
    const artBox = await art.boundingBox();
    expect(card?.y ?? 0).toBeGreaterThan((artBox?.y ?? 0) + (artBox?.height ?? 0));
  }
  expect((await header.boundingBox())?.height).toBeLessThanOrEqual(70);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);

  await expect(page.getByRole("navigation", { name: "More study tools" }).getByRole("link", { name: /Diagnosis Hub/ })).toHaveAttribute("href", "/diagnosis-hub");
  await expect(page.getByRole("img", { name: /UPI QR code/ })).toBeVisible();

  if (viewport.width === 1280) {
    await search.fill("Charaka");
    await expect(page.getByRole("link", { name: /Charaka Samhita/ }).first()).toBeVisible();
    await search.clear();
    await expect(page.getByRole("link", { name: "New to Ayurveda?" })).toHaveAttribute("href", "/atreya/ayurveda-basics");
    await page.getByRole("button", { name: "Herbs & preparations" }).click();
    await expect(page.getByRole("heading", { name: "What makes an herb more than a supplement?" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Explore herbal knowledge" })).toHaveAttribute("href", "/atreya/gut-brain-pharmacology");
  }
});

test("the hero keeps the sculpture and cards available without WebGL", async ({ page }, testInfo) => {
  test.skip(testInfo.project.use.viewport?.width !== 1280, "Canonical desktop functional viewport.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = new Proxy(getContext, {
      apply(target, context, args) {
        return args[0] === "webgl" ? null : Reflect.apply(target, context, args);
      },
    });
  });
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Study features" })).toBeVisible();
  await expect(page.locator('img[src*="atreya-bust-still"]')).toHaveCSS("opacity", "1");
  await expect(page.locator('section[aria-labelledby="home-heading"] canvas')).toHaveCSS("opacity", "0");
  await page.getByRole("button", { name: "Pause card orbit" }).click();
  await page.getByRole("navigation", { name: "Study features" }).getByRole("link", { name: /Handwritten Notes/ }).click();
  await expect(page).toHaveURL(/\/short-notes$/);
});

test("disassembly replaces the still and reassembles it when the pointer leaves", async ({ page }, testInfo) => {
  test.skip(testInfo.project.use.viewport?.width !== 1280, "Canonical desktop functional viewport.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  test.skip(!await page.evaluate(() => Boolean(document.createElement("canvas").getContext("webgl"))), "WebGL is required for this animation.");

  const hero = page.locator('section[aria-labelledby="home-heading"]');
  const still = hero.getByRole("img", { name: /Sculpture bust/ });
  await expect(hero.locator("canvas")).toHaveCSS("opacity", "1");
  await expect(still).toHaveCSS("opacity", "1");
  await hero.locator('[style*="touch-action"]').hover();
  await expect(still).toHaveCSS("opacity", "0");
  await hero.getByRole("heading", { name: "Study Ayurveda with clarity." }).hover();
  await expect(still).toHaveCSS("opacity", "1");
});
