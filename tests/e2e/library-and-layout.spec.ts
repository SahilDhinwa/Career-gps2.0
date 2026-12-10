import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the book shelf and page-turn reader support keyboard reading and expose the original PDF", async ({ page }, testInfo) => {
  test.skip(testInfo.project.use.viewport?.width !== 1280);
  await page.goto("/e-books");
  const shelf = page.getByTestId("ebook-shelf");
  await expect(shelf.getByRole("button")).toHaveCount(9);
  await expect(shelf.getByText("VOL. IX")).toBeVisible();
  const cards = page.getByRole("list", { name: "Individual e-books" }).getByRole("article");
  await expect(cards).toHaveCount(3);
  const [first, second, third] = await cards.evaluateAll((elements) => elements.map((card) => {
    const { left, top } = card.getBoundingClientRect();
    return { left, top, layout: getComputedStyle(card).flexDirection };
  }));
  expect(first.layout).toBe("row");
  expect(first.top).toBe(second.top);
  expect(second.left).toBeGreaterThan(first.left);
  expect(third.left).toBe(first.left);
  const open = shelf.getByRole("button", { name: "The Unspoken Aura", exact: true });
  await expect(open).toHaveCSS("height", "380px");
  await open.click();
  const reader = page.getByRole("dialog", { name: "The Unspoken Aura" });
  await expect(reader).toBeVisible();
  await expect(reader.getByText("Page 1 of 10")).toBeVisible();
  await expect(reader.getByRole("button", { name: "Close" })).toBeFocused();
  await expect(reader.getByRole("button", { name: /^Previous$/ })).toBeDisabled();
  const next = reader.getByRole("button", { name: "Next", exact: true });
  await next.hover();
  await expect(next).toHaveCSS("background-color", "rgb(249, 223, 174)");
  await next.click();
  await expect(reader.getByText("Page 2 of 10")).toBeVisible();
  await expect(reader.getByTestId("turning-leaf")).toHaveCount(0);
  await reader.press("ArrowRight");
  await expect(reader.getByText("Page 3 of 10")).toBeVisible();
  await expect(reader.locator('img[src$="/unspoken-aura/3.webp"]')).toBeVisible();
  await reader.getByRole("button", { name: "Show page text" }).click();
  await expect(reader.locator('img[src$="/unspoken-aura/3.webp"]')).toHaveCount(0);
  await reader.getByRole("button", { name: "Show printed page" }).click();
  await expect(reader.locator('img[src$="/unspoken-aura/3.webp"]')).toBeVisible();
  await expect(reader.getByRole("link", { name: "PDF opens in a new tab" })).toHaveAttribute("href", "/e-books/pdfs/The%20Unspoken%20Aura.pdf");
  await reader.getByRole("button", { name: "Page 1", exact: true }).click();
  await expect(reader.getByText("Page 1 of 10")).toBeVisible();
  const a11y = await new AxeBuilder({ page }).analyze();
  expect(a11y.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(reader).toHaveCount(0);
  await expect(open).toBeFocused();

  const cover = cards.nth(1).getByRole("button", { name: "The Invisible Art of Speaking", exact: true });
  await cover.click();
  const openedFromCover = page.getByRole("dialog", { name: "The Invisible Art of Speaking" });
  await expect(openedFromCover.getByText("Page 1 of 16")).toBeVisible();
  await openedFromCover.getByRole("button", { name: "Close" }).click();
  await expect(cover).toBeFocused();

  await page.getByRole("button", { name: "Read in 3D Book · Nitu Bhaiya Ke Pohe" }).click();
  const singlePage = page.getByRole("dialog", { name: "Nitu Bhaiya Ke Pohe" });
  await expect(singlePage.getByText("Page 1 of 1")).toBeVisible();
  await expect(singlePage.getByRole("button", { name: "Next", exact: true })).toBeDisabled();
  await singlePage.getByRole("button", { name: "Close" }).click();
  await expect(singlePage).toHaveCount(0);
});

test("a real mobile swipe browses the shelf and turns an original page", async ({ browser, baseURL }, testInfo) => {
  test.skip(testInfo.project.use.viewport?.width !== 375);
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 375, height: 720 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "no-preference",
  });
  try {
    const page = await context.newPage();
    await page.goto("/e-books");
    const input = await context.newCDPSession(page);
    const swipe = async (startX: number, endX: number, y: number, beforeRelease?: () => Promise<void>) => {
      await input.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: startX, y }] });
      for (let step = 1; step <= 5; step++) {
        const x = Math.round(startX + (endX - startX) * step / 5);
        await input.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
      }
      await beforeRelease?.();
      await input.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };

    const shelf = page.getByTestId("ebook-shelf");
    await expect(shelf.getByRole("button", { name: "The Unspoken Aura", exact: true })).toHaveCSS("height", "310px");
    await expect(page.getByRole("list", { name: "Individual e-books" }).getByRole("article").first()).toHaveCSS("flex-direction", "column");
    await shelf.scrollIntoViewIfNeeded();
    const shelfBounds = await shelf.boundingBox();
    expect(shelfBounds).not.toBeNull();
    if (!shelfBounds) throw new Error("The bookshelf did not render.");
    await swipe(shelfBounds.x + shelfBounds.width - 24, shelfBounds.x + 24, shelfBounds.y + 55);
    await expect.poll(() => shelf.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
    await shelf.getByRole("button", { name: "3-Second Pause", exact: true }).tap();
    const reader = page.getByRole("dialog", { name: "The Invisible Art of Speaking" });
    await expect(reader.getByText("Page 1 of 16")).toBeVisible();
    const paper = reader.getByTestId("reader-pages");
    await expect(paper).toBeInViewport();
    const bounds = await paper.boundingBox();
    expect(bounds).not.toBeNull();
    if (!bounds) throw new Error("The page did not render.");
    const y = bounds.y + 90;
    const right = bounds.x + bounds.width - 25;
    const turningLeaf = reader.getByTestId("turning-leaf");
    await swipe(right, right - 25, y, async () => {
      await expect(turningLeaf).toHaveAttribute("data-phase", "drag");
      const rotate = await turningLeaf.evaluate((element) => element.style.transform);
      expect(rotate).toMatch(/^rotateY\(-\d/);
      await expect(turningLeaf.getByTestId("leaf-front")).toHaveCSS("backface-visibility", "hidden");
      await expect(turningLeaf.getByTestId("leaf-back")).toHaveCSS("backface-visibility", "hidden");
    });
    await expect(turningLeaf).toHaveCount(0);
    await expect(reader.getByText("Page 1 of 16")).toBeVisible();
    await swipe(right, bounds.x + 25, y);
    await expect(reader.getByText("Page 2 of 16")).toBeVisible();
    await swipe(bounds.x + 25, right, y);
    await expect(reader.getByText("Page 1 of 16")).toBeVisible();
    await reader.getByRole("button", { name: "Next", exact: true }).tap();
    await expect(reader.getByText("Page 2 of 16")).toBeVisible();
    await expect(reader.getByRole("button", { name: "Close" })).toBeInViewport();
    await reader.getByRole("button", { name: "Close" }).tap();
    await expect(reader).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  } finally {
    await context.close();
  }
});

test("interior navbars use the homepage dimensions and handwritten pages retain their script", async ({ page }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  test.setTimeout(60_000);
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav).not.toHaveAttribute("data-site-page");
  const dashboardBox = await nav.locator(".site-container-wide").boundingBox();
  expect(dashboardBox).not.toBeNull();

  for (const path of ["/dinacharya", "/e-books", "/bams-scholar", "/diagnosis-hub", "/account/signup"]) {
    await page.goto(path);
    await expect(nav).toHaveAttribute("data-site-page", "interior");
    const box = await nav.locator(".site-container-wide").boundingBox();
    expect(box?.height).toBe(dashboardBox?.height);
    expect(box?.width).toBe(dashboardBox?.width);
    expect(box?.x).toBe(dashboardBox?.x);
    if (["/dinacharya", "/e-books", "/bams-scholar"].includes(path)) {
      const frame = await page.locator("#main-content .site-container-wide").first().boundingBox();
      expect(frame?.width, path).toBe(dashboardBox?.width);
      expect(frame?.x, path).toBe(dashboardBox?.x);
    }
  }

  await page.goto("/short-notes/swasth-vritta/paper-1/chapter-2");
  const notebook = page.locator("[data-handwritten-canvas]");
  await expect(notebook).toBeVisible();
  const paper = await notebook.locator("[data-notebook-paper]").boundingBox();
  const reading = await notebook.locator("[data-notebook-reading]").boundingBox();
  expect(paper?.width).toBe(dashboardBox?.width);
  expect(paper?.x).toBe(dashboardBox?.x);
  expect(reading?.width).toBeLessThanOrEqual(850);
  expect(await notebook.locator('[style*="var(--font-kalam)"]').first().evaluate((element) => getComputedStyle(element).fontFamily)).toMatch(/Kalam/i);
  await expect(notebook.locator('[style*="31px"], [style*="repeating-linear-gradient"]')).toHaveCount(0);
});
