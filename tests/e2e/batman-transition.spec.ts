import { expect, test } from "@playwright/test";

const profile = { uid: "transition-test-user", email: "transition@example.test", displayName: "Transition Test User", photoURL: null };

test("the profile uses the full viewport and plays the original Batman intro until skipped", async ({ page, request }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/api/auth/me", (route) => route.fulfill({ json: { authenticated: true, profile, role: "user" } }));
  await page.route("https://identitytoolkit.googleapis.com/v1/accounts:lookup?**", (route) => route.fulfill({
    json: { users: [{ localId: profile.uid, displayName: profile.displayName, email: profile.email, emailVerified: true }] },
  }));
  await page.route("https://firestore.googleapis.com/**", (route) => route.fulfill({
    status: 403, json: { error: { status: "PERMISSION_DENIED", message: "Synthetic profile data is unavailable." } },
  }));
  await page.addInitScript(({ apiKey, profile }) => {
    localStorage.setItem("theme", "light");
    localStorage.setItem(`firebase:authUser:${apiKey}:[DEFAULT]`, JSON.stringify({
      uid: profile.uid, email: profile.email, displayName: profile.displayName, emailVerified: true,
      isAnonymous: false, providerData: [], appName: "[DEFAULT]", apiKey,
      stsTokenManager: { accessToken: "synthetic-access-token", refreshToken: "synthetic-refresh-token", expirationTime: Date.now() + 3_600_000 },
    }));

    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.endsWith("/sounds/batman-boom.mp3")) {
        this.addEventListener("playing", () => { document.documentElement.dataset.introSound = "playing"; }, { once: true });
        this.addEventListener("pause", () => { document.documentElement.dataset.introSound = "paused"; }, { once: true });
      }
      return play.call(this);
    };
  }, { apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "test-api-key", profile });

  const soundtrack = await request.get("/sounds/batman-boom.mp3", { headers: { Range: "bytes=0-31" } });
  expect(soundtrack.ok()).toBeTruthy();
  expect(soundtrack.headers()["content-type"]).toMatch(/^audio\/mpeg/);
  await page.goto("/profile");
  await expect(page.getByRole("button", { name: "Change profile picture" })).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL(/\/profile$/);
  const navbar = page.getByRole("navigation", { name: "Main navigation" });
  const profileName = page.getByRole("heading", { name: profile.displayName });
  const profileHeader = profileName.locator("xpath=ancestor::section[1]");
  await expect(profileHeader).toBeVisible();
  expect(await profileName.evaluate((heading) => parseFloat(getComputedStyle(heading).fontSize))).toBeLessThanOrEqual(36);
  if (testInfo.project.use.viewport?.width === 1280) {
    const navBounds = await navbar.locator(".site-container-wide").boundingBox();
    const headerBounds = await profileHeader.boundingBox();
    expect(headerBounds?.x).toBe(navBounds?.x);
    expect(headerBounds?.width).toBe(navBounds?.width);
  }
  if ((page.viewportSize()?.width ?? 0) < 1100) {
    await navbar.getByRole("button", { name: "Open navigation menu" }).click();
  }
  await navbar.getByRole("button", { name: "Toggle Batman Mode" }).click();

  const transition = page.getByRole("dialog", { name: "Batman mode transition" });
  await expect(transition).toBeVisible();
  await expect(transition.getByRole("img", { name: "Batman mode activated" })).toBeVisible();
  expect(await transition.boundingBox()).toEqual({ x: 0, y: 0, ...page.viewportSize() });
  expect(await transition.evaluate((element) => element.parentElement === document.body)).toBe(true);
  await expect(page.locator("html")).toHaveAttribute("data-intro-sound", "playing");
  const skip = transition.getByRole("button", { name: "Skip Intro" });
  await expect(skip).toBeFocused();
  if ((page.viewportSize()?.width ?? 0) < 1100) await skip.click();
  else await page.keyboard.press("Escape");

  await expect(transition).toHaveCount(0);
  await expect(page.locator("html")).toHaveClass(/\bbatman\b/);
  await expect(page.locator("html")).toHaveAttribute("data-intro-sound", "paused");
  await expect(page).toHaveURL(/\/profile$/);
});
