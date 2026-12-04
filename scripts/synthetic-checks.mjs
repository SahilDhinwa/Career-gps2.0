const base = (process.env.SYNTHETIC_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const authToken = process.env.SYNTHETIC_ID_TOKEN;
const authCheck = authToken
  ? ["valid login session creation", "/api/auth/session", 200, { method: "POST", headers: { Origin: base, "Content-Type": "application/json" }, body: JSON.stringify({ idToken: authToken }) }]
  : ["login endpoint rejects cross-site request", "/api/auth/session", 403, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: "not-used" }) }];
const checks = [
  ["landing", "/", 200, {}],
  ["liveness", "/api/health/live", 200, {}],
  ["protected file denies anonymous", "/api/pro-content/notes-pharmacology", 401, {}],
  authCheck,
  ["checkout denies anonymous", "/api/razorpay", 401, { method: "POST", headers: { Origin: base, "Content-Type": "application/json" }, body: JSON.stringify({ planId: "monthly", idempotencyKey: "synthetic_check_0001" }) }],
];
let failed = false;
for (const [name, path, expected, init] of checks) {
  try {
    const response = await fetch(`${base}${path}`, init);
    const pass = response.status === expected;
    console.log(`${pass ? "PASS" : "FAIL"} ${name}: ${response.status} (expected ${expected})`);
    if (!pass) failed = true;
  } catch (error) {
    console.error(`FAIL ${name}: ${error.message}`);
    failed = true;
  }
}
if (failed) process.exitCode = 1;
