import { expect, test } from "@playwright/test";
import { DISEASE_DATABASE, SYSTEM_CLUSTERS } from "../../data/diagnosisDatabase";
import { EVIDENCE_BACKED_CONDITIONS } from "../../data/diagnosis/evidenceBackedConditions";
import { getClinicalResearchCatalog } from "../../data/diagnosis/researchCatalog";
import { runDiagnosisEngine } from "../../lib/clinical/diagnosis-engine";

test("a verified admin can start a coded case and see an automatic match even when the case queue fails", async ({ page }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  let matchRequests = 0;
  await page.route("**/api/clinical/access", (route) => route.fulfill({ json: { authenticated: true, status: "verified", applicantType: "doctor", isAdmin: true, catalog: getClinicalResearchCatalog() } }));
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

  await page.getByText("Check urgent findings", { exact: true }).click();
  const urgent = page.getByRole("checkbox", { name: /Possible cardiac emergency/ });
  await urgent.check();
  await expect(page.getByRole("alert").filter({ hasText: /Research matching and saving are paused/ })).toBeVisible();
  await expect(result).toHaveCount(0);
  expect(matchRequests).toBe(1);
  await urgent.uncheck();
  await expect(result).toBeVisible();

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
  await page.route("**/api/clinical/access", (route) => route.fulfill({ json: { authenticated: true, status: "verified", applicantType: "doctor", catalog: getClinicalResearchCatalog() } }));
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
  await page.getByText("Browse findings").click();
  const search = page.getByRole("searchbox", { name: "Find a symptom or sign" });
  await search.fill("itchy nose");
  await page.getByRole("button", { name: /Itchy nose/ }).click();
  await page.getByRole("button", { name: "Clear finding search" }).click();
  await page.getByRole("combobox", { name: "Relief, trigger or observed sign", exact: true }).selectOption("upa-nasal-symptoms-allergen-exposure");
  await expect(page.getByText(patientName, { exact: true })).toHaveCount(2);
  await page.getByText("I recorded the approved research consent", { exact: false }).click();
  await page.getByRole("button", { name: "Add to pending confirmation queue" }).click();
  await expect(page.getByRole("heading", { name: patientName })).toBeVisible();
  await expect(page.getByRole("button", { name: "All conditions" })).toHaveCount(0);
  const browserStorage = await page.evaluate(() => JSON.stringify([window.localStorage, window.sessionStorage]));
  expect(browserStorage).not.toContain(patientName);

  await page.reload();
  await expect(page.getByRole("heading", { name: savedCase.patientReference })).toBeVisible();
  await expect(page.getByText(patientName, { exact: true })).toHaveCount(0);
  await expect(name).toHaveValue("");
});

test("an admin can browse every condition outside the case workflow", async ({ page, request }, testInfo) => {
  test.skip(![320, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  const path = "/api/clinical/condition-directory";
  const signedOut = await request.get(path);
  expect(signedOut.status()).toBe(401);
  expect(signedOut.headers()["cache-control"]).toBe("private, no-store");
  expect(await signedOut.json()).not.toHaveProperty("conditions");

  const directory = {
    conditions: [
      ...EVIDENCE_BACKED_CONDITIONS.map(({ id, name, hindiName, cluster }) => ({ id, name, hindiName, cluster, status: "research" })),
      ...DISEASE_DATABASE.map(({ id, sanskritName, hindiName, cluster }) => ({ id, name: sanskritName, hindiName, cluster, status: "archived" })),
    ],
    bodyAreas: SYSTEM_CLUSTERS.filter(({ id }) => id !== "all"),
  };
  let canBrowse = true;
  let directoryRequests = 0;
  await page.route("**/api/clinical/access", (route) => route.fulfill({ json: {
    authenticated: true, status: "verified", applicantType: "doctor", isAdmin: canBrowse, catalog: getClinicalResearchCatalog(),
  } }));
  await page.route("**/api/clinical/cases", (route) => route.fulfill({ json: { cases: [] } }));
  await page.route(`**${path}`, (route) => { directoryRequests++; return route.fulfill({ json: directory }); });

  await page.goto("/diagnosis-hub");
  const toggle = page.getByRole("button", { name: "All conditions" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(directoryRequests).toBe(0);
  await toggle.click();

  const panel = page.getByRole("region", { name: "All conditions" });
  const results = panel.getByRole("listitem");
  await expect(results).toHaveCount(directory.conditions.length);
  await expect(panel.getByRole("status")).toHaveText(`${directory.conditions.length} of ${directory.conditions.length} conditions`);
  const search = panel.getByRole("searchbox", { name: "Search conditions" });
  await search.fill("एलर्जिक राइनाइटिस");
  await expect(results).toHaveCount(1);
  await expect(results.first()).toContainText("Allergic rhinitis");
  await search.clear();
  await panel.getByLabel("Record status").selectOption("archived");
  await expect(results).toHaveCount(DISEASE_DATABASE.length);
  await panel.getByLabel("Condition body area").selectOption("joints");
  await expect(results).toHaveCount(DISEASE_DATABASE.filter(({ cluster }) => cluster === "joints").length);
  await search.fill("not in the catalog");
  await expect(panel.getByRole("status")).toHaveText("No conditions match these filters.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);

  canBrowse = false;
  await page.evaluate(() => window.dispatchEvent(new Event("atreya:session-changed")));
  await expect(toggle).toHaveCount(0);
  await expect(panel).toHaveCount(0);
});
