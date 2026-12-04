import { FieldValue } from "firebase-admin/firestore";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const apply = process.argv.includes("--apply");
const MAX_BYTES = 500 * 1024;
const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
const bucketName = process.env.FIREBASE_STORAGE_BUCKET;
if (!projectId || !clientEmail || !privateKey || !bucketName) {
  throw new Error("FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY and FIREBASE_STORAGE_BUCKET are required.");
}
const app = getApps()[0] || initializeApp({ credential: cert({ projectId, clientEmail, privateKey }), storageBucket: bucketName });
const db = getFirestore(app);
const bucket = getStorage(app).bucket(bucketName);

function jpegSize(bytes: Buffer): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) { offset += 1; continue; }
    const marker = bytes[offset + 1];
    const length = bytes.readUInt16BE(offset + 2);
    if (length < 2) return null;
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
      return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
    }
    offset += 2 + length;
  }
  return null;
}

async function main() {
  let cursor: FirebaseFirestore.QueryDocumentSnapshot | undefined;
  let scanned = 0;
  let eligible = 0;
  let migrated = 0;
  let rejected = 0;

  do {
    let query = db.collection("users").orderBy("__name__").limit(200);
    if (cursor) query = query.startAfter(cursor);
    const page = await query.get();
    for (const document of page.docs) {
      scanned += 1;
      const photoURL = document.data().photoURL;
      if (typeof photoURL !== "string" || !photoURL.startsWith("data:image/")) continue;
      eligible += 1;
      const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/i.exec(photoURL);
      if (!match) { rejected += 1; console.warn(`${document.id}: unsupported embedded format; re-upload required`); continue; }
      const bytes = Buffer.from(match[1], "base64");
      const dimensions = jpegSize(bytes);
      if (!dimensions || bytes.length > MAX_BYTES || dimensions.width > 250 || dimensions.height > 250) {
        rejected += 1;
        console.warn(`${document.id}: image exceeds validated JPEG limits; re-upload required`);
        continue;
      }
      const objectPath = `profile-images/${document.id}/avatar.jpg`;
      console.log(`${apply ? "migrate" : "would migrate"}: ${document.id} -> ${objectPath}`);
      if (!apply) continue;
      await bucket.file(objectPath).save(bytes, {
        resumable: false,
        contentType: "image/jpeg",
        metadata: { cacheControl: "private, max-age=300", metadata: { ownerUid: document.id } },
      });
      const version = Date.now();
      await document.ref.update({
        photoURL: `/api/profile/image?v=${version}`,
        photoObject: objectPath,
        photoWidth: dimensions.width,
        photoHeight: dimensions.height,
        photoContentType: "image/jpeg",
        photoVersion: version,
        updatedAt: FieldValue.serverTimestamp(),
      });
      migrated += 1;
    }
    cursor = page.docs.at(-1);
    if (page.size < 200) cursor = undefined;
  } while (cursor);

  console.log(JSON.stringify({ mode: apply ? "apply" : "dry-run", scanned, eligible, migrated, rejected }));
  if (rejected > 0) process.exitCode = 2;
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
