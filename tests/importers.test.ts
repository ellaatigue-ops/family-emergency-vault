// tests/importers.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { parseCSV, parseImportFile } from "../lib/importers.ts";

test("parseCSV handles quoted commas, escaped quotes, and UTF-8 BOM", () => {
  const csv = '\uFEFFname,url,username,password,note\r\n"Bank, Main",https://bank.example,ahmad,"p@ss""word","Line 1, note"';
  const rows = parseCSV(csv);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[1], [
    "Bank, Main",
    "https://bank.example",
    "ahmad",
    'p@ss"word',
    "Line 1, note",
  ]);
});

test("Detects and parses Chrome Passwords CSV export", () => {
  const chromeCsv = [
    "name,url,username,password,note",
    "GitHub,https://github.com,ahmad@example.com,Sup3rSecret!,Work account",
    "iCloud,https://icloud.com,ahmad@icloud.com,ApplePass99,",
  ].join("\n");

  const res = parseImportFile("Chrome Passwords.csv", chromeCsv);
  assert.equal(res.format, "chrome_csv");
  assert.equal(res.items.length, 2);
  assert.equal(res.items[0].service, "GitHub");
  assert.match(res.items[0].recoveryKey, /User: ahmad@example\.com/);
  assert.match(res.items[0].recoveryKey, /Password: Sup3rSecret!/);
  assert.match(res.items[0].notes, /Work account/);
});

test("Detects and parses Apple Passwords CSV with OTPAuth", () => {
  const appleCsv = [
    "Title,URL,Username,Password,Notes,OTPAuth",
    "Cloudflare,https://dash.cloudflare.com,ops@example.com,CfPass!,DNS,otpauth://totp/CF?secret=JBSWY3DPEHPK3PXP",
  ].join("\n");

  const res = parseImportFile("Passwords.csv", appleCsv);
  assert.equal(res.format, "apple_csv");
  assert.equal(res.items.length, 1);
  assert.match(res.items[0].recoveryKey, /TOTP: otpauth:\/\/totp/);
});

test("Detects and parses Bitwarden CSV export", () => {
  const bwCsv = [
    "folder,favorite,type,name,notes,fields,reprompt,login_uri,login_username,login_password,login_totp",
    ",0,login,Stripe,Billing,,0,https://dashboard.stripe.com,finance@example.com,Str1pePass,",
  ].join("\n");

  const res = parseImportFile("bitwarden_export.csv", bwCsv);
  assert.equal(res.format, "bitwarden_csv");
  assert.equal(res.items.length, 1);
  assert.equal(res.items[0].service, "Stripe");
  assert.match(res.items[0].recoveryKey, /Str1pePass/);
});

test("Extracts Google 2FA Backup-codes.txt ignoring explanatory prose", () => {
  const googleTxt = `
SAVE YOUR BACKUP CODES
Keep these backup codes somewhere safe but accessible.

1. 8492 0174
2. 1104 9283
3. 7361 4829
4. 5920 6612

* You can only use each backup code once.
`;

  const res = parseImportFile("Backup-codes-ahmad.txt", googleTxt);
  assert.equal(res.format, "backup_codes_txt");
  assert.equal(res.items.length, 1);
  assert.equal(res.items[0].category, "backup_codes");
  assert.equal(res.items[0].service, "Google 2FA Backup Codes");
  assert.equal(res.items[0].backupCodes?.length, 4);
  assert.equal(res.items[0].backupCodes?.[0].code, "8492-0174");
  assert.equal(res.items[0].backupCodes?.[0].used, false);
});

test("Extracts GitHub recovery codes TXT", () => {
  const ghTxt = `a1b2c-d3e4f\n98765-abcde\nf00ba-12345\n`;
  const res = parseImportFile("github-recovery-codes.txt", ghTxt);
  assert.equal(res.format, "backup_codes_txt");
  assert.equal(res.items[0].service, "GitHub 2FA Recovery Codes");
  assert.equal(res.items[0].backupCodes?.length, 3);
});

test("Extracts standalone Apple ID Recovery Key TXT", () => {
  const appleTxt = "Apple ID Recovery Key:\nRK9A-44LM-Q82P-X7VT-99BC-W1ZD-55HF\n";
  const res = parseImportFile("apple-id-recovery.txt", appleTxt);
  assert.equal(res.format, "recovery_key_txt");
  assert.equal(res.items.length, 1);
  assert.equal(res.items[0].category, "recovery_key");
  assert.equal(res.items[0].recoveryKey, "RK9A-44LM-Q82P-X7VT-99BC-W1ZD-55HF");
});

test("Parses JSON export safely", () => {
  const json = JSON.stringify([
    {
      service: "Ledger Seed",
      category: "seed_phrase",
      recoveryKey: "word1 word2 word3",
      notes: "Safe box",
    },
  ]);
  const res = parseImportFile("vault-backup.json", json);
  assert.equal(res.format, "json_export");
  assert.equal(res.items.length, 1);
  assert.equal(res.items[0].category, "seed_phrase");
});
