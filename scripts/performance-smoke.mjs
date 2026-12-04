import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";

const base = (process.env.PERFORMANCE_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const routes = ["/", "/pricing", "/mcq-practice/charaka/test-1"];
const budgets = { lcpMs: 4_000, cls: 0.1, jsBytes: 2_000_000, longTaskMs: 750 };
let server;

async function serverIsReady() {
  try {
    const response = await fetch(base, { signal: AbortSignal.timeout(1_000) });
    return response.ok;
  } catch {
    return false;
  }
}

if (!(await serverIsReady())) {
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start"], {
    cwd: process.cwd(),
    env: process.env,
    stdio: "inherit",
  });

  for (let attempt = 0; attempt < 60 && !(await serverIsReady()); attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  if (!(await serverIsReady())) {
    server.kill("SIGTERM");
    throw new Error(`Production server did not become ready at ${base}. Run pnpm build first.`);
  }
}

const browser = await chromium.launch({ headless: true });
let failed = false;

try {
for (const route of routes) {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: (1_600_000 / 8),
    uploadThroughput: (750_000 / 8),
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.addInitScript(() => {
    const metrics = { cls: 0, lcp: 0, inp: 0, longTaskMs: 0 };
    Object.assign(window, { __ATREYA_PERF__: metrics });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) metrics.lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) metrics.cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) metrics.longTaskMs += entry.duration;
    }).observe({ type: "longtask", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (entry.interactionId) metrics.inp = Math.max(metrics.inp, entry.duration);
    }).observe({ type: "event", buffered: true, durationThreshold: 16 });
  });
  await page.goto(`${base}${route}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForTimeout(5_000);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(500);
  const result = await page.evaluate(() => {
    const jsBytes = performance.getEntriesByType("resource")
      .filter((entry) => entry.name.includes("/_next/") && entry.name.endsWith(".js"))
      .reduce((sum, entry) => sum + (entry.transferSize || entry.encodedBodySize || 0), 0);
    return { ...window.__ATREYA_PERF__, jsBytes };
  });
  const violations = [];
  if (result.lcp > budgets.lcpMs) violations.push(`LCP ${result.lcp.toFixed(0)}ms`);
  if (result.cls > budgets.cls) violations.push(`CLS ${result.cls.toFixed(3)}`);
  if (result.jsBytes > budgets.jsBytes) violations.push(`JS ${result.jsBytes}B`);
  if (result.longTaskMs > budgets.longTaskMs) violations.push(`long tasks ${result.longTaskMs.toFixed(0)}ms`);
  console.log(`${violations.length ? "FAIL" : "PASS"} ${route} LCP=${result.lcp.toFixed(0)}ms CLS=${result.cls.toFixed(3)} INP=${result.inp.toFixed(0)}ms JS=${Math.round(result.jsBytes / 1024)}KiB longTasks=${result.longTaskMs.toFixed(0)}ms`);
  if (violations.length) { console.error(`  ${violations.join(", ")}`); failed = true; }
  await context.close();
}
} finally {
  await browser.close();
  server?.kill("SIGTERM");
}
if (failed) process.exitCode = 1;
