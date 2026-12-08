import { expect, test } from "@playwright/test";

test.setTimeout(60_000);

test("Ask Atreya opens from the homepage and answers in both study modes", async ({ page }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  await page.goto("/");
  await page.getByRole("link", { name: "Ask Atreya", exact: true }).click();
  await expect(page).toHaveURL(/\/ask-atreya$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "Ask Atreya" })).toBeVisible();
  const avatar = page.getByRole("region", { name: "Ask Atreya chat" }).locator("img");
  await expect(avatar).toHaveAttribute("src", /ask_atreya-transparent\.png/);
  await expect.poll(() => avatar.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "What are the three doshas?" }).click();
  await expect(page.getByRole("link", { name: /WHO.*terminologies on Ayurveda/ })).toBeVisible();
  await expect(page.getByText("Vata is associated with movement.")).toBeVisible();

  await page.getByRole("combobox", { name: "Answer mode" }).selectOption("student");
  await page.getByRole("combobox", { name: "Answer language" }).selectOption("hi");
  await page.getByLabel("Your question").fill("रसपंचक के अंग क्या हैं?");
  await page.getByRole("button", { name: "Ask Atreya", exact: true }).click();
  await expect(page.getByRole("heading", { name: "रसपंचक" })).toBeVisible();
  await expect(page.getByText(/पाँच अंकों के लिए परिभाषा/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Rasapanchaka handwritten chapter/ })).toHaveAttribute("href", "/short-notes/dravyaguna/rasapanchaka");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);

  await page.getByRole("button", { name: "Clear chat" }).click();
  await expect(page.getByRole("heading", { name: "रसपंचक" })).toHaveCount(0);
  await expect(page.getByLabel("Your question")).toBeFocused();
});

test("chapter shortcuts prefill a question and the guide redirects medical requests", async ({ page }, testInfo) => {
  test.skip(testInfo.project.use.viewport?.width !== 1280);
  await page.goto("/short-notes/dravyaguna/rasapanchaka");
  await page.getByRole("link", { name: "Ask about this chapter" }).click();
  await expect(page.getByRole("combobox", { name: "Answer mode" })).toHaveValue("student");
  await expect(page.getByLabel("Your question")).toHaveValue(/Rasapanchaka/);
  await page.getByLabel("Your question").fill("Can I take a herb for my diabetes?");
  await page.getByRole("button", { name: "Ask Atreya", exact: true }).click();
  await expect(page.getByText(/consult a qualified healthcare professional/)).toBeVisible();
  await expect(page.getByRole("link", { name: /NCCIH.*Ayurvedic medicine and safety/ })).toBeVisible();

  await page.getByLabel("Your question").fill("What year did humans land on Mars?");
  await page.getByRole("button", { name: "Ask Atreya", exact: true }).click();
  await expect(page.getByText(/don’t have enough study material/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/don’t have enough study material/)).toHaveCount(0);
});
