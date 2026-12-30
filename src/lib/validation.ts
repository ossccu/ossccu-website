export const NAME_REGEX = /^[^0-9]+$/;
export const DIGITS_ONLY_REGEX = /^\d+$/;

export const VALIDATION_ERRORS = {
  NAME_REQUIRED: "Please enter your full name.",
  NAME_NO_NUMBERS: "Full name cannot contain numbers.",
  STUDENT_ID_REQUIRED: "Student ID is mandatory.",
  STUDENT_ID_DIGITS: "Student ID must contain numbers only.",
  BATCH_REQUIRED: "Batch is required.",
  BATCH_RANGE: "Batch must be a number between 1 and 100.",
} as const;

export function isValidName(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && NAME_REGEX.test(trimmed);
}

export function isValidStudentId(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && DIGITS_ONLY_REGEX.test(trimmed);
}

export function isValidBatch(value: string | number): boolean {
  const str = String(value).trim();
  if (!DIGITS_ONLY_REGEX.test(str)) return false;
  const num = Number(str);
  return Number.isInteger(num) && num >= 1 && num <= 100;
}

export function formatBatch(batch?: string | null, fallback = "City University"): string {
  if (!batch) return fallback;
  const trimmed = batch.trim();
  if (!trimmed) return fallback;
  if (DIGITS_ONLY_REGEX.test(trimmed)) {
    return `Batch ${trimmed}`;
  }
  return trimmed;
}

export function extractNumericBatch(batch?: string | null): string {
  if (!batch) return "";
  const trimmed = batch.trim();
  if (DIGITS_ONLY_REGEX.test(trimmed)) return trimmed;
  const stripped = trimmed.replace(/^batch\s+/i, "");
  return DIGITS_ONLY_REGEX.test(stripped) ? stripped : "";
}
