const required = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
  "FIREBASE_PROJECT_ID",
  "FIREBASE_CLIENT_EMAIL",
  "FIREBASE_PRIVATE_KEY",
  "FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_RAZORPAY_KEY_ID",
  "RAZORPAY_KEY_ID",
  "RAZORPAY_KEY_SECRET",
  "RAZORPAY_WEBHOOK_SECRET",
  "NEXT_PUBLIC_SITE_URL",
  "RATE_LIMIT_SALT",
  "ANALYTICS_HASH_SALT",
  "PAYMENTS_ENABLED",
  "NEXT_PUBLIC_PAYMENTS_ENABLED",
  "NEXT_PUBLIC_ANALYTICS_ENABLED",
];

const missing = required.filter((name) => !process.env[name]?.trim());
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}
if (process.env.FIREBASE_PROJECT_ID !== process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
  console.error("Firebase public/admin project IDs do not match.");
  process.exit(1);
}
if (!["true", "false"].includes(process.env.PAYMENTS_ENABLED) || process.env.PAYMENTS_ENABLED !== process.env.NEXT_PUBLIC_PAYMENTS_ENABLED) {
  console.error("PAYMENTS_ENABLED and NEXT_PUBLIC_PAYMENTS_ENABLED must match and be true or false.");
  process.exit(1);
}
if (!["true", "false"].includes(process.env.NEXT_PUBLIC_ANALYTICS_ENABLED)) {
  console.error("NEXT_PUBLIC_ANALYTICS_ENABLED must be true or false.");
  process.exit(1);
}
let siteUrl;
try {
  siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL);
} catch {
  console.error("NEXT_PUBLIC_SITE_URL must be an absolute URL.");
  process.exit(1);
}
if (siteUrl.protocol !== "https:" && siteUrl.hostname !== "localhost") {
  console.error("NEXT_PUBLIC_SITE_URL must use HTTPS outside localhost.");
  process.exit(1);
}
console.log("Environment contract valid.");
