const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { after, before } = require("node:test");
const {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} = require("@firebase/rules-unit-testing");
const { ref, uploadBytes } = require("firebase/storage");

let environment;

before(async () => {
  environment = await initializeTestEnvironment({
    projectId: "atreya-storage-rules-test",
    storage: {
      rules: fs.readFileSync(path.join(process.cwd(), "storage.rules"), "utf8"),
    },
  });
});
after(async () => environment.cleanup());

test("profile image upload is owner and content-type constrained", async () => {
  const alice = environment.authenticatedContext("alice").storage();
  const bob = environment.authenticatedContext("bob").storage();
  const bytes = new Uint8Array([1, 2, 3]);
  await assertSucceeds(uploadBytes(ref(alice, "profile-images/alice/avatar.jpg"), bytes, {
    contentType: "image/jpeg",
  }));
  await assertFails(uploadBytes(ref(bob, "profile-images/alice/avatar.jpg"), bytes, {
    contentType: "image/jpeg",
  }));
  await assertFails(uploadBytes(ref(alice, "profile-images/alice/avatar.svg"), bytes, {
    contentType: "image/svg+xml",
  }));
});

test("browser clients cannot upload protected content", async () => {
  const alice = environment.authenticatedContext("alice").storage();
  await assertFails(uploadBytes(ref(alice, "pro-content/notes/private.pdf"), new Uint8Array([1]), {
    contentType: "application/pdf",
  }));
});
