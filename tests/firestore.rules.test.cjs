const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { after, before, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} = require("@firebase/rules-unit-testing");
const { doc, getDoc, setDoc, updateDoc } = require("firebase/firestore");

let environment;

before(async () => {
  environment = await initializeTestEnvironment({
    projectId: "atreya-rules-test",
    firestore: {
      rules: fs.readFileSync(path.join(process.cwd(), "firestore.rules"), "utf8"),
    },
  });
});

beforeEach(async () => environment.clearFirestore());
after(async () => environment.cleanup());

test("profile creation is server-only and owner updates are allowlisted", async () => {
  const db = environment
    .authenticatedContext("alice", { email: "alice@example.test" })
    .firestore();
  const ref = doc(db, "users/alice");
  await assertFails(setDoc(ref, { uid: "alice", email: "alice@example.test", displayName: "Alice" }));
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "users/alice"), {
      uid: "alice", email: "alice@example.test", displayName: "Alice", schemaVersion: 1,
    });
  });
  await assertSucceeds(updateDoc(ref, { displayName: "Alice Scholar" }));
  await assertFails(updateDoc(ref, { role: "admin" }));
  await assertFails(updateDoc(ref, { isPremium: true }));
});

test("cross-user profile access and all client entitlement writes fail", async () => {
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "users/bob"), {
      uid: "bob",
      email: "bob@example.test",
      displayName: "Bob",
    });
  });
  const alice = environment.authenticatedContext("alice", {
    email: "alice@example.test",
  }).firestore();
  await assertFails(getDoc(doc(alice, "users/bob")));
  await assertFails(setDoc(doc(alice, "entitlements/alice"), {
    status: "active",
    featureSetId: "pro",
  }));
  assert.ok(true);
});

test("progress is owner-only and schema constrained", async () => {
  const alice = environment.authenticatedContext("alice", {
    email: "alice@example.test",
  }).firestore();
  const bob = environment.authenticatedContext("bob", {
    email: "bob@example.test",
  }).firestore();
  const ref = doc(alice, "users/alice/progress/lesson-1");
  await assertSucceeds(setDoc(ref, {
    itemId: "lesson-1",
    kind: "lesson",
    completed: true,
    schemaVersion: 1,
  }));
  await assertFails(getDoc(doc(bob, "users/alice/progress/lesson-1")));
  await assertFails(setDoc(doc(alice, "users/alice/progress/bad"), {
    itemId: "bad",
    kind: "lesson",
    completed: true,
    role: "admin",
  }));
});

test("clinical cases and credential reviews are server-only", async () => {
  const clinician = environment.authenticatedContext("clinician", {
    email: "clinician@example.test",
  }).firestore();

  await assertFails(setDoc(doc(clinician, "clinical_cases/case-1"), {
    clinicianUid: "clinician",
    outcome: "pending",
  }));
  await assertFails(getDoc(doc(clinician, "clinical_cases/case-1")));
  await assertFails(setDoc(doc(clinician, "clinical_credential_reviews/review-1"), {
    subjectUid: "clinician",
    decision: "verified",
  }));
});
