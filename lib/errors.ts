// lib/errors.ts
// Extracts human-readable error details from Error, DOMException, and Supabase PostgrestError objects.

export function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }

  if (typeof err === "object" && err !== null) {
    const obj = err as {
      message?: unknown;
      code?: unknown;
      details?: unknown;
      hint?: unknown;
    };
    if (typeof obj.message === "string" && obj.message.trim()) {
      const codePrefix =
        typeof obj.code === "string" && obj.code.trim() ? `[${obj.code}] ` : "";
      const hintSuffix =
        typeof obj.hint === "string" && obj.hint.trim() ? ` (${obj.hint})` : "";
      return `${codePrefix}${obj.message}${hintSuffix}`;
    }
  }

  return fallback;
}
