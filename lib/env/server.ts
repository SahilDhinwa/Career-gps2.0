import "server-only";

export class EnvironmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EnvironmentError";
  }
}

export function requireServerEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new EnvironmentError(`Missing required environment variable: ${name}`);
  return value;
}

export function validateFirebaseProjectPair(): void {
  const adminProject = requireServerEnv("FIREBASE_PROJECT_ID");
  const publicProject = requireServerEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID");
  if (adminProject !== publicProject) {
    throw new EnvironmentError(
      "FIREBASE_PROJECT_ID and NEXT_PUBLIC_FIREBASE_PROJECT_ID must identify the same project."
    );
  }
}
