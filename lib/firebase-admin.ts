
import "server-only";

import {
  cert,
  getApps,
  initializeApp,
  type App,
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";
import { getStorage } from "firebase-admin/storage";
import { requireServerEnv, validateFirebaseProjectPair } from "./env/server";

import {
  getFirestore,
  type Firestore,
} from "firebase-admin/firestore";

const APP_NAME = "atreya-med-admin";

// Your existing named Firestore database.
const DATABASE_ID = "default";

function getAdminApp(): App {
  const existing = getApps().find(
    (app) => app.name === APP_NAME
  );

  if (existing) {
    return existing;
  }

  validateFirebaseProjectPair();
  const projectId = requireServerEnv("FIREBASE_PROJECT_ID");
  const clientEmail = requireServerEnv("FIREBASE_CLIENT_EMAIL");
  const privateKey = requireServerEnv("FIREBASE_PRIVATE_KEY").replace(/\\n/g, "\n");

  return initializeApp(
    {
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    },
    APP_NAME
  );
}

export function getAdminAuth() {
  return getAuth(getAdminApp());
}

export function getAdminDb(): Firestore {
  return getFirestore(
    getAdminApp(),
    DATABASE_ID
  );
}

export function getAdminBucket() {
  const bucketName =
    process.env.FIREBASE_STORAGE_BUCKET?.trim() ||
    requireServerEnv("NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET");
  return getStorage(getAdminApp()).bucket(bucketName);
}
