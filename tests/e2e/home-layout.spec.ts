import { expect, test } from "@playwright/test";

test("ATREYA Med homepage keeps the header and primary actions in proportion", async ({ page }, testInfo) => {
  const viewport = testInfo.project.use.viewport;
  test.skip(!viewport || ![320, 768, 1100, 1280, 1440].includes(viewport.width), "Phone, tablet, and desktop layout checkpoints.");
  if (!viewport) return;

  await page.route("**/api/auth/me", (route) => route.fulfill({ json: { authenticated: false } }));
  await page.goto("/");
  const header = page.getByRole("navigation", { name: "Main navigation" });
  const title = page.getByRole("heading", { name: "Study Ayurveda with clarity." });
  const primary = page.getByRole("link", { name: "BAMS Scholar Hub", exact: true });
  const search = page.getByRole("textbox", { name: "Search courses and study topics" });
  const art = page.getByRole("img", { name: /Bronze bust of Maharishi Atreya/ });
  await expect(title).toBeVisible();
  await expect(search).toBeInViewport();
  await expect(primary).toBeInViewport();
  await expect(art).toBeVisible();
  await expect.poll(() => art.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  if (viewport.width >= 1100) {
    await expect(header.getByRole("link", { name: "Ayurveda Global", exact: true })).toBeVisible();
    await expect(header.getByRole("link", { name: "Sign Up", exact: true })).toBeVisible();
    const titleBox = await title.boundingBox();
    const artBox = await art.boundingBox();
    expect(artBox?.x).toBeGreaterThan((titleBox?.x ?? 0) + (titleBox?.width ?? 0));
  } else {
    await expect(header.getByRole("button", { name: "Open navigation menu" })).toBeVisible();
  }
  expect((await header.boundingBox())?.height).toBeLessThanOrEqual(70);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);

  const tools = page.getByRole("navigation", { name: "Quick study tools" });
  await expect(tools.getByRole("link", { name: /Handwritten notes/ })).toHaveAttribute("href", "/short-notes");
  await expect(tools.getByRole("link", { name: /Diagnosis Hub/ })).toHaveAttribute("href", "/diagnosis-hub");
  await expect(page.getByRole("img", { name: /UPI QR code/ })).toBeVisible();

  if (viewport.width === 1280) {
    await search.fill("Charaka");
    await expect(page.getByRole("link", { name: /Charaka Samhita/ }).first()).toBeVisible();
    await search.clear();
    await page.getByRole("link", { name: "New to Ayurveda?" }).click();
    await expect(page).toHaveURL(/#global-discovery-box$/);
    await page.getByRole("button", { name: "Herbs & preparations" }).click();
    await expect(page.getByRole("heading", { name: "What makes an herb more than a supplement?" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Explore herbal knowledge" })).toHaveAttribute("href", "/atreya/gut-brain-pharmacology");
  }
});

test("Atreya's sculpture loads on demand and returns to the poster when 3D fails", async ({ page }, testInfo) => {
  test.skip(testInfo.project.use.viewport?.width !== 1280, "Canonical desktop functional viewport.");
  let requests = 0;
  await page.route("**/maharishi-atreya-bust.glb", (route) => {
    requests += 1;
    return route.fulfill({ status: 404, body: "" });
  });

  await page.goto("/");
  const poster = page.getByRole("img", { name: /Bronze bust of Maharishi Atreya/ });
  const button = page.getByRole("button", { name: "Explore in 3D" });
  await expect(poster).toBeVisible();
  await expect(button).toBeVisible();
  await expect(page.locator("model-viewer")).toHaveCount(0);
  expect(requests).toBe(0);

  await button.click();
  await expect(page.getByRole("button", { name: "Retry 3D" })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("3D is unavailable. The still is shown.")).toBeVisible();
  await expect(poster).toBeVisible();
  expect(requests).toBe(1);
});

test("Atreya's sculpture rotates from the center of the viewer", async ({ page }, testInfo) => {
  test.skip(testInfo.project.use.viewport?.width !== 1280, "Canonical desktop functional viewport.");
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  await expect(page.getByRole("button", { name: "View still" })).toBeVisible({ timeout: 25_000 });

  const model = page.locator("model-viewer");
  const bounds = await model.boundingBox();
  if (!bounds) throw new Error("The sculpture viewer could not be positioned.");

  const orbit = () => page.evaluate(() => document.querySelector("model-viewer")?.getCameraOrbit().theta ?? 0);
  const initialOrbit = await orbit();
  const centerX = bounds.x + bounds.width / 2;
  const centerY = bounds.y + bounds.height / 2;
  await page.mouse.move(centerX, centerY);
  await page.mouse.down();
  await page.mouse.move(centerX + 70, centerY, { steps: 8 });
  await page.mouse.up();
  await expect.poll(async () => Math.abs((await orbit()) - initialOrbit)).toBeGreaterThan(0.15);

  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Explore in 3D" })).toBeFocused();
  await expect(page.getByRole("img", { name: /Bronze bust of Maharishi Atreya/ })).toBeVisible();
  expect(errors).toEqual([]);
});
