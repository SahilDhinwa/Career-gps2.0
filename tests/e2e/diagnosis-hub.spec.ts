import { expect, test } from "@playwright/test";
import { runDiagnosisEngine } from "../../lib/clinical/diagnosis-engine";

test("a verified admin can start a coded case and see an automatic match even when the case queue fails", async ({ page }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  let matchRequests = 0;
  await page.route("**/api/clinical/access", (route) => route.fulfill({ json: { authenticated: true, status: "verified", applicantType: "doctor", isAdmin: true } }));
  await page.route("**/api/clinical/cases", (route) => route.fulfill({ status: 503, json: { error: "Research queue temporarily unavailable." } }));
  await page.route("**/api/clinical/diagnose", (route) => {
    matchRequests++;
    const data = route.request().postDataJSON();
    expect(data).not.toHaveProperty("patientReference");
    expect(data).not.toHaveProperty("patientName");
    return route.fulfill({ json: runDiagnosisEngine(data) });
  });
  await page.goto("/diagnosis-hub");

  await expect(page.getByText("Admin access verified")).toBeVisible();
  await expect(page.getByText("Research queue temporarily unavailable.")).toBeVisible();
  const area = page.getByRole("combobox", { name: "Body area", exact: true });
  await expect(area).toBeDisabled();
  const reference = page.getByLabel("Coded patient reference");
  const name = page.getByLabel("Patient name (private)");
  await name.fill("SYN");
  await reference.fill("SYN");
  await page.getByText("I understand the research restrictions", { exact: false }).click();
  const start = page.getByRole("button", { name: "Start case", exact: true });
  await expect(start).toBeDisabled();
  await expect(page.getByText("Enter a separate study code for the research dashboard.")).toBeVisible();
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
  await expect(name).toHaveValue("");
  await expect(reference).toHaveValue("");
  await expect(area).toBeDisabled();
});

test("a doctor's patient card shows the name locally and falls back to the code after reload", async ({ page }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  const patientName = "Synthetic Example Patient";
  const savedCase = {
    id: "synthetic-case-id", caseCode: "DX-QA-02", patientReference: "QA-002",
    suggestedConditionName: "Allergic rhinitis", fitScore: 85, outcome: "pending",
  };
  let saved = false;
  await page.route("**/api/clinical/access", (route) => route.fulfill({ json: { authenticated: true, status: "verified", applicantType: "doctor" } }));
  await page.route("**/api/clinical/diagnose", (route) => {
    expect(route.request().postData()).not.toContain(patientName);
    return route.fulfill({ json: runDiagnosisEngine(route.request().postDataJSON()) });
  });
  await page.route("**/api/clinical/cases", (route) => {
    if (route.request().method() === "GET") {
      return route.fulfill({ json: { cases: saved ? [savedCase] : [] } });
    }
    expect(route.request().postData()).not.toContain(patientName);
    expect(route.request().postDataJSON().patientReference).toBe(savedCase.patientReference);
    saved = true;
    return route.fulfill({ json: { case: savedCase } });
  });

  await page.goto("/diagnosis-hub");
  const name = page.getByLabel("Patient name (private)");
  await page.getByLabel("Coded patient reference").fill(savedCase.patientReference);
  await page.getByText("I understand the research restrictions", { exact: false }).click();
  const start = page.getByRole("button", { name: "Start case", exact: true });
  await expect(start).toBeDisabled();
  await name.fill(patientName);
  await start.click();
  await page.getByRole("button", { name: "Nose, breathing & chest", exact: true }).click();
  await page.getByText("Browse or search findings").click();
  const search = page.getByRole("searchbox", { name: "Find a symptom or sign" });
  await search.fill("itchy nose");
  await page.getByRole("button", { name: /Itchy nose/ }).click();
  await page.getByRole("combobox", { name: "Relief, trigger or observed sign", exact: true }).selectOption("upa-nasal-symptoms-allergen-exposure");
  await expect(page.getByText(patientName, { exact: true })).toHaveCount(2);
  await page.getByText("I recorded the approved research consent", { exact: false }).click();
  await page.getByRole("button", { name: "Add to pending confirmation queue" }).click();
  await expect(page.getByRole("heading", { name: patientName })).toBeVisible();
  const browserStorage = await page.evaluate(() => JSON.stringify([window.localStorage, window.sessionStorage]));
  expect(browserStorage).not.toContain(patientName);

  await page.reload();
  await expect(page.getByRole("heading", { name: savedCase.patientReference })).toBeVisible();
  await expect(page.getByText(patientName, { exact: true })).toHaveCount(0);
  await expect(name).toHaveValue("");
});
