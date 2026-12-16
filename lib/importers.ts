// lib/importers.ts
// 100% client-side parsers for Chrome, Apple Passwords, Bitwarden, 1Password CSV exports,
// 2FA backup code TXT files (Google/GitHub/generic), and JSON exports.
// Files are parsed strictly in browser memory and never uploaded unencrypted.

import type { BackupCodeEntry, VaultItemPlaintext } from "./crypto.ts";

export type VaultCategory =
  | "recovery_key"
  | "backup_codes"
  | "seed_phrase"
  | "account_map";

export type DetectedImportFormat =
  | "chrome_csv"
  | "apple_csv"
  | "bitwarden_csv"
  | "generic_csv"
  | "backup_codes_txt"
  | "recovery_key_txt"
  | "json_export";

export interface ImportedVaultDraft extends VaultItemPlaintext {
  tempId: string;
  category: VaultCategory;
  sourceFormat: DetectedImportFormat;
}

export interface ParseImportResult {
  format: DetectedImportFormat;
  items: ImportedVaultDraft[];
  warnings: string[];
}

/**
 * RFC 4180-compliant CSV parser supporting quoted fields, embedded newlines,
 * escaped quotes (""), CRLF/LF, and UTF-8 BOM stripping.
 */
export function parseCSV(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

function makeTempId(idx: number): string {
  return `imp_${idx}_${Math.random().toString(36).slice(2, 8)}`;
}

function inferServiceFromFilename(filename: string): string {
  const base = filename
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();

  const lower = base.toLowerCase();
  if (lower.includes("github")) return "GitHub 2FA Recovery Codes";
  if (lower.includes("google") || lower.includes("backup codes")) {
    return "Google 2FA Backup Codes";
  }
  if (lower.includes("apple") || lower.includes("icloud")) {
    return "Apple ID Recovery Key";
  }
  if (lower.includes("discord")) return "Discord 2FA Backup Codes";
  if (lower.includes("microsoft")) return "Microsoft Recovery Key";
  return base ? base.slice(0, 80) : "Imported Recovery Item";
}

/**
 * Parses CSV exports from Chrome, Apple Passwords, Bitwarden, 1Password, or generic CSVs.
 */
function parsePasswordManagerCSV(text: string): ParseImportResult {
  const rows = parseCSV(text);
  if (rows.length < 2) {
    return {
      format: "generic_csv",
      items: [],
      warnings: ["CSV file has no data rows."],
    };
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const idx = (names: string[]) =>
    names.map((n) => headers.indexOf(n)).find((i) => i !== -1) ?? -1;

  // Detect source password manager
  let format: DetectedImportFormat = "generic_csv";
  if (headers.includes("login_password") || headers.includes("login_uri")) {
    format = "bitwarden_csv";
  } else if (headers.includes("otpauth") && headers.includes("title")) {
    format = "apple_csv";
  } else if (
    headers.includes("name") &&
    headers.includes("url") &&
    headers.includes("username") &&
    headers.includes("password")
  ) {
    format = "chrome_csv";
  }

  const nameCol = idx(["name", "title", "service", "account"]);
  const urlCol = idx(["url", "login_uri", "website", "uri"]);
  const userCol = idx(["username", "login_username", "email", "user"]);
  const passCol = idx(["password", "login_password", "recovery_key", "secret", "key"]);
  const otpCol = idx(["otpauth", "login_totp", "totp", "2fa"]);
  const noteCol = idx(["note", "notes", "comment"]);

  const items: ImportedVaultDraft[] = [];
  const warnings: string[] = [];

  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    const rawName = nameCol >= 0 ? (cols[nameCol] || "").trim() : "";
    const rawUrl = urlCol >= 0 ? (cols[urlCol] || "").trim() : "";
    const rawUser = userCol >= 0 ? (cols[userCol] || "").trim() : "";
    const rawPass = passCol >= 0 ? (cols[passCol] || "").trim() : "";
    const rawOtp = otpCol >= 0 ? (cols[otpCol] || "").trim() : "";
    const rawNote = noteCol >= 0 ? (cols[noteCol] || "").trim() : "";

    const service = rawName || rawUrl || rawUser;
    if (!service && !rawPass && !rawOtp) continue;

    const secretParts: string[] = [];
    if (rawUser) secretParts.push(`User: ${rawUser}`);
    if (rawPass) secretParts.push(`Password: ${rawPass}`);
    if (rawOtp) secretParts.push(`TOTP: ${rawOtp}`);

    if (secretParts.length === 0) {
      warnings.push(`Row ${r + 1} (${service}) skipped: no credentials or key found.`);
      continue;
    }

    const noteParts: string[] = [];
    if (rawUrl && rawUrl !== service) noteParts.push(`URL: ${rawUrl}`);
    if (rawNote) noteParts.push(rawNote);

    items.push({
      tempId: makeTempId(r),
      category: rawOtp && !rawPass ? "recovery_key" : "account_map",
      sourceFormat: format,
      service: service || `Row ${r + 1}`,
      recoveryKey: secretParts.join(" | "),
      notes: noteParts.join(" — "),
    });
  }

  return { format, items, warnings };
}

/**
 * Extracts 2FA backup codes or a standalone Recovery Key from TXT files
 * (e.g., Google Backup-codes-*.txt, GitHub recovery-codes.txt, Apple ID key).
 */
function parseRecoveryTxt(text: string, filename: string): ParseImportResult {
  const cleaned = text.replace(/^\uFEFF/, "").trim();
  const service = inferServiceFromFilename(filename);

  if (!cleaned) {
    return {
      format: "recovery_key_txt",
      items: [],
      warnings: ["Text file is empty."],
    };
  }

  const lines = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Match typical 2FA backup codes per line:
  // - Google: "1. 8492 0174" or "8492 0174"
  // - GitHub / Discord / Generic: "a1b2c-d3e4f", "ABCD-EFGH", "12345678"
  const extractedCodes: BackupCodeEntry[] = [];
  for (const line of lines) {
    const stripped = line.replace(/^\d+[.)]\s*/, "").trim();
    const isGoogleStyle = /^\d{4}[\s-]?\d{4}$/.test(stripped);
    const isAlphaNumCode =
      /^[A-Za-z0-9]{4,6}-[A-Za-z0-9]{4,6}$/.test(stripped) ||
      /^[A-Za-z0-9]{6,12}$/.test(stripped);

    // Avoid treating normal English words as codes (require at least one digit or hyphen)
    const hasDigitOrDash = /[\d-]/.test(stripped);
    if ((isGoogleStyle || isAlphaNumCode) && hasDigitOrDash) {
      extractedCodes.push({
        code: stripped.replace(/\s+/g, "-"),
        used: false,
      });
    }
  }

  if (extractedCodes.length >= 2) {
    return {
      format: "backup_codes_txt",
      items: [
        {
          tempId: makeTempId(0),
          category: "backup_codes",
          sourceFormat: "backup_codes_txt",
          service,
          recoveryKey: "",
          backupCodes: extractedCodes,
          notes: `Imported from ${filename}`,
        },
      ],
      warnings: [],
    };
  }

  // Fallback: treat entire content (or long dashed recovery key) as a single Recovery Key
  const longKeyMatch = cleaned.match(/[A-Z0-9]{4}(?:-[A-Z0-9]{4}){3,}/i);
  const keyValue = longKeyMatch ? longKeyMatch[0].toUpperCase() : cleaned;

  return {
    format: "recovery_key_txt",
    items: [
      {
        tempId: makeTempId(0),
        category: "recovery_key",
        sourceFormat: "recovery_key_txt",
        service,
        recoveryKey: keyValue,
        notes: `Imported from ${filename}`,
      },
    ],
    warnings: [],
  };
}

/**
 * Parses a JSON array of vault items (or `{ items: [...] }`).
 */
function parseJsonExport(text: string): ParseImportResult {
  const parsed = JSON.parse(text) as unknown;
  const rawList = Array.isArray(parsed)
    ? parsed
    : typeof parsed === "object" &&
        parsed !== null &&
        Array.isArray((parsed as { items?: unknown[] }).items)
      ? (parsed as { items: unknown[] }).items
      : [];

  const validCategories: VaultCategory[] = [
    "recovery_key",
    "backup_codes",
    "seed_phrase",
    "account_map",
  ];

  const items: ImportedVaultDraft[] = [];
  rawList.forEach((entry, i) => {
    if (typeof entry !== "object" || entry === null) return;
    const obj = entry as Record<string, unknown>;
    const service = typeof obj.service === "string" ? obj.service.trim() : "";
    const recoveryKey =
      typeof obj.recoveryKey === "string" ? obj.recoveryKey.trim() : "";
    const notes = typeof obj.notes === "string" ? obj.notes.trim() : "";
    const category = validCategories.includes(obj.category as VaultCategory)
      ? (obj.category as VaultCategory)
      : "recovery_key";

    const backupCodes = Array.isArray(obj.backupCodes)
      ? obj.backupCodes
          .filter(
            (c): c is { code: string; used?: boolean } =>
              typeof c === "object" &&
              c !== null &&
              typeof (c as { code?: unknown }).code === "string"
          )
          .map((c) => ({ code: c.code.trim(), used: Boolean(c.used) }))
      : undefined;

    if (!service && !recoveryKey && (!backupCodes || backupCodes.length === 0)) {
      return;
    }

    items.push({
      tempId: makeTempId(i),
      category,
      sourceFormat: "json_export",
      service: service || `Imported Item ${i + 1}`,
      recoveryKey,
      backupCodes,
      notes,
    });
  });

  return { format: "json_export", items, warnings: [] };
}

/**
 * Unified local file parser entry point. Detects CSV, JSON, or TXT automatically.
 */
export function parseImportFile(
  filename: string,
  content: string
): ParseImportResult {
  const lowerName = filename.toLowerCase();
  const trimmed = content.trim();

  if (lowerName.endsWith(".json") || trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      return parseJsonExport(trimmed);
    } catch {
      return {
        format: "json_export",
        items: [],
        warnings: ["Invalid JSON file structure."],
      };
    }
  }

  if (lowerName.endsWith(".csv")) {
    return parsePasswordManagerCSV(content);
  }

  return parseRecoveryTxt(content, filename);
}
