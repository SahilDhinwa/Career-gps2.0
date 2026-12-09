import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { getClinicalResearchCatalog } from "../../data/diagnosis/researchCatalog";

const publicJourneys = [
  "/",
  "/pricing",
  "/account/login",
  "/account/signup",
  "/atreya/ayurveda-basics",
  "/blog",
  "/blog/dinacharya-for-beginners",
  "/bams-scholar",
  "/diagnosis-hub",
  "/mcq-practice/charaka/test-1",
  "/mcq-practice/rasa-shastra",
  "/mcq-practice/roga-nidana",
  "/short-notes/dravyaguna",
  "/short-notes/rasa-shastra",
  "/e-books",
];

for (const route of publicJourneys) {
  test(`${route} has no serious accessibility or runtime failures`, async ({ page }) => {
    await page.route("**/api/events", (request) => request.fulfill({ status: 202, json: { accepted: true } }));
    const failures: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") failures.push(message.text());
    });
    page.on("pageerror", (error) => failures.push(error.message));
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBeLessThan(400);
    await expect(page.locator("#main-content")).toBeVisible();
    await expect(page.locator("main")).toHaveCount(1);
    expect(await response?.headerValue("x-content-type-options")).toBe("nosniff");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact || ""))).toEqual([]);
    expect(failures).toEqual([]);
  });
}

test("search returns a valid learning destination", async ({ page }, testInfo) => {
  test.skip((testInfo.project.use.viewport?.width ?? 0) !== 1280, "Canonical functional viewport.");
  await page.goto("/");
  await page.getByRole("textbox", { name: /search/i }).fill("Charaka");
  const result = page.getByRole("link", { name: /Charaka Samhita/i }).first();
  await expect(result).toBeVisible();
  await result.click();
  await expect(page).toHaveURL(/charaka/);
});

test("Ayurveda explorers can finish the public lesson and open the correct signup path", async ({ page }, testInfo) => {
  const width = testInfo.project.use.viewport?.width ?? 0;
  test.skip(width !== 375 && width !== 1280, "Canonical mobile and desktop functional viewports.");
  await page.goto("/atreya");
  await expect(page.getByRole("link", { name: "Start free lesson" })).toHaveAttribute("href", "/atreya/ayurveda-basics");
  const lessonEvents: string[] = [];
  await page.route("**/api/events", async (route) => {
    const event = route.request().postDataJSON();
    if (event?.contentId === "ayurveda-basics") lessonEvents.push(event.name);
    await route.fulfill({ status: 202, json: { accepted: true } });
  });
  await page.goto("/");
  await page.getByRole("link", { name: "New to Ayurveda?" }).click();
  await expect(page).toHaveURL(/\/atreya\/ayurveda-basics$/);
  await expect(page.getByRole("heading", { name: "Ayurveda Basics: The Three Doshas" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Check answer" })).toBeDisabled();
  await page.getByRole("radio", { name: "Vata", exact: true }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toHaveText(/Try again/);
  await page.getByRole("radio", { name: "Pitta", exact: true }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toHaveText(/Correct/);
  await expect.poll(() => lessonEvents).toEqual(["content_open", "quiz_complete"]);

  await page.getByRole("link", { name: "Create an Ayurveda explorer account" }).click();
  await expect(page).toHaveURL(/\/account\/signup\?/);
  const signupUrl = new URL(page.url());
  expect(signupUrl.searchParams.get("redirect")).toBe("/atreya/ayurveda-basics");
  const accountTypes = page.getByRole("group", { name: "I am joining as" });
  await expect(accountTypes.getByRole("button")).toHaveCount(4);
  await expect(accountTypes.getByRole("button", { name: /Ayurveda explorers/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("textbox", { name: "Full name" })).toHaveCount(0);
  await page.getByRole("button", { name: "Continue to signup" }).click();
  await expect(page.getByRole("heading", { name: "Complete your signup" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Full name" })).toBeVisible();
});

test("tagged lesson records course interest after the quiz and carries attribution into signup", async ({ page }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));
  const events: { name: string; campaign?: string }[] = [];
  let firstInterestAttempt = true;
  await page.route("**/api/events", async (route) => {
    const event = route.request().postDataJSON();
    if (event?.contentId === "ayurveda-basics") events.push(event);
    if (event?.name === "course_interest" && firstInterestAttempt) {
      firstInterestAttempt = false;
      await route.fulfill({ status: 503, json: { accepted: false } });
      return;
    }
    await route.fulfill({ status: 202, json: { accepted: true } });
  });

  await page.goto("/atreya/ayurveda-basics?campaign=dinacharya-intl&unused=not-a-dimension");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/atreya\/ayurveda-basics$/);
  const interest = page.getByRole("button", { name: "I’m interested in a Dinacharya course" });
  await expect(interest).toHaveCount(0);
  await page.getByRole("radio", { name: "Pitta", exact: true }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await interest.click();
  await expect(page.getByRole("alert").filter({ hasText: "We couldn’t record your interest." })).toBeVisible();
  await interest.click();
  await expect(page.getByRole("button", { name: "Interest recorded" })).toBeDisabled();
  await expect.poll(() => events.map(({ name, campaign }) => [name, campaign])).toEqual([
    ["content_open", "dinacharya-intl"], ["quiz_complete", "dinacharya-intl"],
    ["course_interest", "dinacharya-intl"], ["course_interest", "dinacharya-intl"],
  ]);
  await page.getByRole("link", { name: "Create an Ayurveda explorer account" }).click();
  await expect(page).toHaveURL(/\/account\/signup\?/);
  expect(new URL(page.url()).searchParams.get("campaign")).toBe("dinacharya-intl");
});

test("Blog is reachable from the desktop and mobile navigation and links to the free lesson", async ({ page }, testInfo) => {
  const width = testInfo.project.use.viewport?.width ?? 0;
  test.skip(![375, 1100, 1280].includes(width));
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  if (width < 1100) await nav.getByRole("button", { name: "Open navigation menu" }).click();
  await nav.getByRole("link", { name: "Blog", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Ayurveda Blog" })).toBeVisible();
  await page.getByRole("link", { name: "Read the Dinacharya guide" }).click();
  await expect(page.getByRole("heading", { name: /Dinacharya for Beginners/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Take the free Ayurveda Basics lesson" })).toHaveAttribute("href", "/atreya/ayurveda-basics");
});

test("shared quiz player completes and persists guest result", async ({ page }, testInfo) => {
  test.skip((testInfo.project.use.viewport?.width ?? 0) !== 1280, "Canonical functional viewport.");
  await page.goto("/mcq-practice/charaka/test-1");
  for (let question = 0; question < 20; question += 1) {
    await page.locator("button").filter({ has: page.locator("span[lang='hi']") }).first().click();
    await page.getByRole("button", { name: question === 19 ? "Finish Test" : "Next Question" }).click();
  }
  await expect(page.getByRole("heading", { name: "Test Complete" })).toBeVisible();
  const stored = await page.evaluate(() => localStorage.getItem("atreya_guest_progress_v1"));
  expect(stored).toContain("quiz:charaka-test-1");
});

test("second-professional papers link to chapter quizzes and reveal cited answers", async ({ page }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));

  await page.goto("/mcq-practice");
  await page.getByRole("link", { name: /Rasa Shastra & B\.K\./ }).click();
  await expect(page).toHaveURL(/\/mcq-practice\/rasa-shastra$/);
  await expect(page.getByRole("heading", { name: "Rasa Shastra & Bhaishajya Kalpana" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Paper 1/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Paper 2/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /University Papers/ }).last()).toHaveAttribute("href", "/bams-hub/papers#papers-2023-rasa-2");
  await page.getByRole("link", { name: /Chapter-wise Practice/ }).click();
  await expect(page).toHaveURL(/\/mcq-practice\/rasa-shastra\/paper-1\/chapter-wise$/);
  await expect(page.getByRole("heading", { name: "Paper 1 Chapter-wise Practice" })).toBeVisible();
  await page.getByRole("link", { name: /Paribhasha & Bhasma Pariksha/ }).click();
  await expect(page).toHaveURL(/\/mcq-practice\/rasa-shastra\/paper-1\/chapter-wise\/paribhasha-bhasma-pariksha$/);
  await expect(page.getByText("Question 1 / 10")).toBeVisible();
  await expect(page.getByText("Answer explanation")).toHaveCount(0);
  await page.locator("button").filter({ has: page.locator("span[lang='hi']") }).first().click();
  await expect(page.getByText("Answer explanation")).toBeVisible();
  await expect(page.getByRole("link", { name: /Prakriya Paribhasha/ })).toHaveAttribute("href", /ncismindia\.org/);
  await expect(page.getByRole("button", { name: "Next Question" })).toBeVisible();
  await page.getByRole("button", { name: "Next Question" }).click();
  await expect(page.getByText("Answer explanation")).toHaveCount(0);

  await page.goto("/mcq-practice/roga-nidana");
  await expect(page.getByRole("heading", { name: "Roga Nidana & Vikriti Vigyana" })).toBeVisible();
  await page.getByRole("link", { name: /Chapter-wise Practice/ }).click();
  await expect(page).toHaveURL(/\/mcq-practice\/roga-nidana\/paper-1\/chapter-wise$/);
  await expect(page.getByRole("link", { name: /Nidana Panchaka/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Rogi & Roga Pariksha/ })).toBeVisible();

  await page.goto("/mcq-practice/roga-nidana/chapter-wise/nidana-panchaka");
  await expect(page).toHaveURL(/\/roga-nidana\/paper-1\/chapter-wise\/nidana-panchaka$/);
  await expect(page.getByRole("link", { name: "Back to Test Directory" })).toHaveAttribute("href", "/mcq-practice/roga-nidana/paper-1/chapter-wise");
});

test("new short-note subjects use chapter hubs and open exam-focused notes", async ({ page }, testInfo) => {
  test.skip(![375, 1280].includes(testInfo.project.use.viewport?.width ?? 0));

  await page.goto("/short-notes/dravyaguna");
  await expect(page.getByRole("heading", { name: "Dravyaguna Vigyan" })).toBeVisible();
  await page.getByRole("link", { name: /Rasapanchaka: Complete Framework/ }).click();
  await expect(page).toHaveURL(/\/short-notes\/dravyaguna\/rasapanchaka$/);
  await expect(page.getByRole("heading", { name: "Chapter 1 · Rasapanchaka: Complete Framework" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open the NCISM curriculum" })).toBeVisible();

  await page.goto("/short-notes/rasa-shastra");
  await expect(page.getByRole("heading", { name: "Rasashastra & Bhaishajya Kalpana" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Chapter 2 · Bhasma Pariksha/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Chapter 4 · Panchavidha Kashaya Kalpana/ })).toBeVisible();
});

test("signed-out readers can open and download every restored e-book", async ({ page, request }, testInfo) => {
  const width = testInfo.project.use.viewport?.width;
  test.skip(width !== 375 && width !== 1280, "Canonical desktop and mobile functional viewports.");
  await page.goto("/e-books");
  await expect(page.getByRole("heading", { name: "Exclusive Vault Editions" })).toBeVisible();
  const books = [
    ["The Unspoken Aura", "/The%20Glass%20World.pdf"],
    ["The Invisible Art of Speaking", "/The_Invisible_Art_of_Speaking.pdf"],
    ["Nitu Bhaiya Ke Pohe", "/neetu-bhaiya.pdf"],
  ] as const;
  for (const [title, oldPdf] of books) {
    const pdf = `/e-books/pdfs/${encodeURIComponent(`${title}.pdf`)}`;
    const read = page.getByRole("link", { name: `Open PDF for ${title} (opens in a new tab)` });
    const download = page.getByRole("link", { name: `Download ${title} PDF` });
    await expect(read).toHaveAttribute("href", pdf);
    await expect(download).toHaveAttribute("href", pdf);
    await expect(download).toHaveAttribute("download", `${title}.pdf`);
    const response = await request.get(pdf);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()["content-type"]).toContain("application/pdf");
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
    const legacy = await request.get(oldPdf);
    expect(legacy.ok()).toBeTruthy();
    expect(new URL(legacy.url()).pathname).toBe(pdf);
  }
  await page.goto("/the-unspoken-aura");
  await expect(page).toHaveURL(/\/e-books#unspoken-aura$/);
});

test("signed-out readers can download the restored BAMS papers and notes", async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.use.viewport?.width !== 1280, "Canonical functional viewport.");
  await page.goto("/bams-hub/papers");
  await expect(page.getByRole("link", { name: /^Download / })).toHaveCount(10);
  await page.goto("/bams-hub/notes");
  await expect(page.getByRole("link", { name: /^Download / })).toHaveCount(5);
  for (const route of ["/pdfs/dg-1(2023).pdf", "/notepdfs/maharasa.pdf", "/api/pro-content/practical-market-survey"]) {
    const response = await request.get(route);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()["content-type"]).toContain("application/pdf");
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
  }
});

test("diagnosis hub is credential-gated for signed-out visitors", async ({ page }, testInfo) => {
  test.skip((testInfo.project.use.viewport?.width ?? 0) !== 1280, "Canonical functional viewport.");
  await page.goto("/diagnosis-hub");
  await expect(page.getByRole("heading", { name: "Verified professionals only" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Apply as doctor" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Apply as intern" })).toBeVisible();
  const access = await page.request.get("/api/clinical/access");
  const accessStatus = await access.json();
  expect(accessStatus).toMatchObject({ authenticated: false, status: "not_authenticated", error: "Sign in to access the clinical research workspace." });
  expect(accessStatus).not.toHaveProperty("catalog");
  expect(await page.content()).not.toContain("evidence-carpal-tunnel");
  const cases = await page.request.get("/api/clinical/cases");
  expect(cases.status()).toBe(401);
});

test("verified diagnosis workspace filters findings and renders one candidate", async ({ page }, testInfo) => {
  test.skip((testInfo.project.use.viewport?.width ?? 0) !== 1280, "Canonical functional viewport.");
  await page.route("**/api/clinical/access", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ authenticated: true, status: "verified", applicantType: "doctor", accessMode: "independent_research", catalog: getClinicalResearchCatalog() }),
  }));
  const fixture = {
    id: "synthetic-case", caseCode: "TEST-001", patientReference: "TEST-A",
    suggestedConditionName: "Tension-type headache", fitScore: 94, outcome: "pending", finalDiagnosis: "",
  };
  await page.route("**/api/clinical/cases", (route) => {
    if (route.request().method() === "PATCH") {
      const update = route.request().postDataJSON();
      expect(update).toMatchObject({ caseId: fixture.id, outcome: "confirmed", finalDiagnosis: "Tension-type headache" });
      fixture.outcome = update.outcome;
      fixture.finalDiagnosis = update.finalDiagnosis;
      return route.fulfill({ json: { updated: true } });
    }
    return route.fulfill({ json: { cases: [fixture] } });
  });
  await page.route("**/api/clinical/diagnose", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      candidate: {
        id: "evidence-tension-type-headache",
        name: "Tension-type headache",
        hindiName: "तनाव-प्रकार का सिरदर्द",
        fitScore: 94,
        matchedFilterIds: ["sym-bilateral-pressing-headache", "upa-not-worse-routine-activity"],
        unmatchedSelectedFilterIds: [],
        rationale: ["Bilateral pressing or tightening headache", "Not worsened by routine physical activity"],
        redFlags: ["Urgent red flags still require assessment."],
        engineVersion: "research-rules-test",
      },
      insufficientReason: null,
    }),
  }));

  await page.goto("/diagnosis-hub");
  await expect(page.getByRole("heading", { name: /Diagnostic candidate/ })).toBeVisible();
  await page.getByLabel("Patient name (private)").fill("Synthetic Example");
  await page.getByLabel("Coded patient reference").fill("QA101");
  await page.getByRole("checkbox", { name: /I understand the research restrictions/ }).check();
  await page.getByRole("button", { name: "Start case" }).click();
  await page.getByRole("combobox", { name: "Body area", exact: true }).selectOption("head");
  await page.getByRole("combobox", { name: "Main symptom", exact: true }).selectOption("sym-bilateral-pressing-headache");
  await page.getByRole("combobox", { name: "Relief, trigger or observed sign", exact: true }).selectOption("upa-not-worse-routine-activity");
  await expect(page.getByRole("heading", { name: "Tension-type headache", level: 2 })).toBeVisible();
  await expect(page.getByText("rule match / 100")).toBeVisible();
  await expect(page.getByText(/disease topics|diseases available/i)).toHaveCount(0);
  await page.getByRole("button", { name: "Record follow-up outcome" }).click();
  await page.getByPlaceholder("Your independent final diagnosis").fill("Tension-type headache");
  await page.getByPlaceholder("Tests/findings used for confirmation", { exact: false }).fill("Synthetic follow-up findings");
  await page.getByRole("button", { name: "Tick: agrees" }).click();
  await expect(page.getByText("Clinician-confirmed outcome recorded.")).toBeVisible();
  await expect(page.locator("#case-queue").getByText("Final diagnosis:", { exact: false })).toBeVisible();
});

test("signup separates doctor and intern credential applications", async ({ page }, testInfo) => {
  test.skip((testInfo.project.use.viewport?.width ?? 0) !== 1280, "Canonical functional viewport.");
  await page.goto("/account/signup");

  await page.getByRole("button", { name: /^Doctor / }).click();
  await expect(page.getByRole("group", { name: "Professional verification" })).toHaveCount(0);
  await page.getByRole("button", { name: "Continue to signup" }).click();
  await expect(page.getByRole("group", { name: "Professional verification" })).toBeVisible();
  await expect(page.getByLabel("Registration number")).toBeVisible();
  await expect(page.getByLabel("Supervising doctor")).toHaveCount(0);

  await page.getByRole("button", { name: "Change account type" }).click();
  await page.getByRole("button", { name: /^Medical intern / }).click();
  await page.getByRole("button", { name: "Continue to signup" }).click();
  await expect(page.getByRole("group", { name: "Intern verification" })).toBeVisible();
  await expect(page.getByLabel("Provisional registration number")).toBeVisible();
  await expect(page.getByLabel("Supervising doctor")).toBeVisible();
  await expect(page.getByLabel("Supervisor registration number")).toBeVisible();
  await expect(page.getByLabel("Expected internship completion")).toBeVisible();
});

test("mobile navigation exposes and restores accessible state", async ({ page }, testInfo) => {
  test.skip((testInfo.project.use.viewport?.width ?? 1280) >= 1100, "Desktop navigation is visible.");
  await page.goto("/");
  const trigger = page.locator('button[aria-controls="mobile-navigation"]');
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: "Upgrade to Pro" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeFocused();
});

test("theme snapshots retain stable landing structure", async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  test.skip((testInfo.project.use.viewport?.width ?? 0) !== 1280, "One canonical visual viewport.");
  for (const theme of ["light", "dark", "batman"]) {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate((value) => localStorage.setItem("theme", value), theme);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page).toHaveScreenshot(`landing-${theme}.png`, {
      fullPage: true,
      animations: "disabled",
      maxDiffPixelRatio: 0.01,
      timeout: 15_000,
    });
  }
});
