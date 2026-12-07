import { expect, test } from "@playwright/test";
import { runDiagnosisEngine } from "../../lib/clinical/diagnosis-engine";

test("a verified admin can start a coded case and see an automatic match even when the case queue fails", async ({ page }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  let matchRequests = 0;
  await page.route("**/api/clinical/access", (route) => route.fulfill({ json: { authenticated: true, status: "verified", isAdmin: true } }));
  await page.route("**/api/clinical/cases", (route) => route.fulfill({ status: 503, json: { error: "Research queue temporarily unavailable." } }));
  await page.route("**/api/clinical/diagnose", (route) => {
    matchRequests++;
    const data = route.request().postDataJSON();
    expect(data).not.toHaveProperty("patientReference");
    return route.fulfill({ json: runDiagnosisEngine(data) });
  });
  await page.goto("/diagnosis-hub");

  await expect(page.getByText("Admin access verified")).toBeVisible();
  await expect(page.getByText("Research queue temporarily unavailable.")).toBeVisible();
  const area = page.getByRole("combobox", { name: "Body area", exact: true });
  await expect(area).toBeDisabled();
  const reference = page.getByLabel("Coded patient reference");
  await reference.fill("Full Patient Name");
  await page.getByText("I understand the research restrictions", { exact: false }).click();
  const start = page.getByRole("button", { name: "Start case", exact: true });
  await expect(start).toBeDisabled();
  await reference.fill("QA-001");
  await start.click();

  await area.selectOption("respiratory");
  await page.getByRole("combobox", { name: "Main symptom", exact: true }).selectOption("sym-itchy-nose-clear-discharge");
  await expect(page.getByText("Add another observed symptom", { exact: false })).toBeVisible();
  expect(matchRequests).toBe(0);
  await page.getByRole("combobox", { name: "Relief, trigger or observed sign", exact: true }).selectOption("upa-nasal-symptoms-allergen-exposure");
  const result = page.getByRole("link", { name: /View research candidate.*Allergic rhinitis/ });
  await expect(result).toBeVisible();
  expect(matchRequests).toBe(1);
  await expect(page.getByRole("heading", { name: "Allergic rhinitis" })).toBeVisible();

  await page.getByRole("button", { name: "Nose, breathing & chest", exact: true }).click();
  await expect(result).toBeVisible();
  await page.getByRole("button", { name: /Remove Itchy nose/ }).click();
  await expect(result).toHaveCount(0);
  await expect(page.getByText("Add a main symptom to start matching.")).toBeVisible();
  await page.getByRole("button", { name: "Start a different case" }).click();
  await expect(reference).toHaveValue("");
  await expect(area).toBeDisabled();
});
