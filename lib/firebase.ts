
import {
  initializeApp,
  getApps,
  getApp,
} from "firebase/app";

import {
  getAuth,
  GoogleAuthProvider,
} from "firebase/auth";

import {
  getFirestore,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";

const configuredAuthDomain =
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;

function getAuthDomain() {
  if (
    process.env.NODE_ENV !== "production" ||
    !process.env.NEXT_PUBLIC_SITE_URL
  ) {
    return configuredAuthDomain;
  }

  try {
    // Keep Firebase's popup/redirect helper on the same origin as the app.
    // Requests under /__/auth are transparently proxied in next.config.js.
    return new URL(
      process.env.NEXT_PUBLIC_SITE_URL
    ).host;
  } catch {
    return configuredAuthDomain;
  }
}

const publicConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: getAuthDomain(),
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const missingPublicConfig = Object.entries(publicConfig)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (typeof window !== "undefined" && missingPublicConfig.length > 0) {
  throw new Error(
    `Firebase client configuration is incomplete: ${missingPublicConfig.join(", ")}.`
  );
}

// Client components are rendered on the server during static generation. A
// non-secret placeholder prevents the browser-only Auth SDK from rejecting the
// build; the real browser bundle still fails fast above when configuration is
// absent.
const firebaseConfig = missingPublicConfig.length === 0
  ? publicConfig
  : {
      apiKey: "build-only-api-key",
      authDomain: "build-only.invalid",
      projectId: "build-only",
      storageBucket: "build-only.invalid",
      messagingSenderId: "000000000000",
      appId: "1:000000000000:web:build-only",
    };

// Reuse the existing Firebase application.
const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

// Firebase Authentication.
export const auth = getAuth(app);

// Google Authentication.
export const googleProvider = new GoogleAuthProvider();

// Explicitly connect to the named Firestore database.
// Database ID: default (without parentheses).
export const db = getFirestore(app, "default");
export const storage = getStorage(app);
