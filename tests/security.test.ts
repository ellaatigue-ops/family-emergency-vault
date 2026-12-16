// tests/security.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import {
  computeKeyFingerprint,
  decryptVaultItem,
  encryptVaultItem,
  generateEmergencyKey,
  generateVaultDEK,
  normalizeEmergencyKey,
  unwrapDEKWithSecret,
  wrapDEKWithSecret,
} from "../lib/crypto.ts";
import { signRejectToken, verifyRejectToken } from "../lib/emergency-token.ts";

const FAST_TEST_ITERATIONS = 5_000;

test("Dual-wrapped DEK encrypts/decrypts via both Master Password and Emergency Key", async () => {
  const dek = await generateVaultDEK(true);
  const masterPassword = "My-Strong-Family-Passphrase-2026!";
  const emergencyKey = generateEmergencyKey();

  assert.match(emergencyKey, /^[2-9A-HJ-NP-Z]{4}(-[2-9A-HJ-NP-Z]{4}){5}$/);

  const masterWrapped = await wrapDEKWithSecret(dek, masterPassword, FAST_TEST_ITERATIONS);
  const emergencyWrapped = await wrapDEKWithSecret(dek, emergencyKey, FAST_TEST_ITERATIONS);

  const ownerId = "owner-uuid-123";
  const itemId = "item-uuid-456";
  const secretData = {
    service: "Apple ID",
    recoveryKey: "ABCD-EFGH-IJKL-MNOP",
    notes: "Primary iPhone recovery key",
  };

  const encrypted = await encryptVaultItem(dek, ownerId, itemId, secretData);

  // 1. Decrypt via Master Password unwrapped DEK
  const dekFromMaster = await unwrapDEKWithSecret(masterWrapped, masterPassword);
  const decryptedByOwner = await decryptVaultItem(dekFromMaster, ownerId, itemId, encrypted);
  assert.deepEqual(decryptedByOwner, secretData);

  // 2. Decrypt via printed Emergency Key unwrapped DEK
  const dekFromEmergency = await unwrapDEKWithSecret(emergencyWrapped, emergencyKey);
  const decryptedByFamily = await decryptVaultItem(dekFromEmergency, ownerId, itemId, encrypted);
  assert.deepEqual(decryptedByFamily, secretData);
});

test("Wrong Master Password or Emergency Key fails DEK unwrap immediately", async () => {
  const dek = await generateVaultDEK(true);
  const wrapped = await wrapDEKWithSecret(dek, "Correct-Password-123!", FAST_TEST_ITERATIONS);

  await assert.rejects(
    () => unwrapDEKWithSecret(wrapped, "Wrong-Password-123!"),
    /Decryption failed/
  );
});

test("AAD binding prevents cross-item or cross-owner ciphertext substitution", async () => {
  const dek = await generateVaultDEK(true);
  const encrypted = await encryptVaultItem(dek, "owner-A", "item-1", {
    service: "Bank",
    recoveryKey: "SECRET",
    notes: "",
  });

  // Attempting to decrypt under a different itemId must fail
  await assert.rejects(
    () => decryptVaultItem(dek, "owner-A", "item-2", encrypted),
    /Integrity check failed/
  );

  // Even if attacker tampers with the plaintext aad field to match item-2, AES-GCM tag fails
  const tampered = { ...encrypted, aad: "v2:owner-A:item-2" };
  await assert.rejects(
    () => decryptVaultItem(dek, "owner-A", "item-2", tampered),
    /Decryption failed/
  );
});

test("Emergency Key rotation re-wraps DEK without re-encrypting vault items", async () => {
  const dek = await generateVaultDEK(true);
  const oldKey = generateEmergencyKey();
  const newKey = generateEmergencyKey();

  const itemEncrypted = await encryptVaultItem(dek, "owner-1", "item-1", {
    service: "Gmail 2FA",
    recoveryKey: "",
    backupCodes: [{ code: "1234-5678", used: false }],
    notes: "",
  });

  const newWrapped = await wrapDEKWithSecret(dek, newKey, FAST_TEST_ITERATIONS);
  const oldFp = await computeKeyFingerprint(oldKey);
  const newFp = await computeKeyFingerprint(newKey);
  assert.notEqual(oldFp, newFp);

  const unwrapped = await unwrapDEKWithSecret(newWrapped, newKey);
  const decrypted = await decryptVaultItem(unwrapped, "owner-1", "item-1", itemEncrypted);
  assert.equal(decrypted.service, "Gmail 2FA");
});

test("normalizeEmergencyKey accepts raw QR JSON or lowercase dashed key", () => {
  const key = "A9F2-K4M8-P7Q1-X3Z9-B6D5-R8T2";
  assert.equal(normalizeEmergencyKey("  a9f2-k4m8-p7q1-x3z9-b6d5-r8t2  "), key);
  assert.equal(
    normalizeEmergencyKey(JSON.stringify({ url: "https://example.com", key })),
    key
  );
});

test("HMAC-SHA256 reject tokens verify valid tokens and reject expired/tampered ones", () => {
  const secret = "0123456789abcdef0123456789abcdef0123456789abcdef";
  const now = 1_800_000_000;
  const futureExp = now + 7 * 86400;
  const pastExp = now - 60;

  const signed = signRejectToken("req-uuid-001", futureExp, secret);
  assert.equal(verifyRejectToken(signed.requestId, signed.exp, signed.token, now, secret), true);

  // Tampered requestId
  assert.equal(verifyRejectToken("req-uuid-002", signed.exp, signed.token, now, secret), false);

  // Tampered expiry
  assert.equal(verifyRejectToken(signed.requestId, futureExp + 1, signed.token, now, secret), false);

  // Expired token
  const expired = signRejectToken("req-uuid-001", pastExp, secret);
  assert.equal(verifyRejectToken(expired.requestId, expired.exp, expired.token, now, secret), false);

  // Malformed hex token
  assert.equal(verifyRejectToken(signed.requestId, signed.exp, "not-valid-hex", now, secret), false);
});
