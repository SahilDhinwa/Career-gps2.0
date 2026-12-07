export function isCodedPatientReference(reference: string): boolean {
  const value = reference.trim();
  return /^[A-Z]{2,4}$/.test(value) ||
    (/^[A-Za-z][A-Za-z0-9_-]{1,39}$/.test(value) && /[0-9]/.test(value));
}
