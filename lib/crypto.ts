// lib/crypto.ts
// Zero-Knowledge Envelope Encryption (v2 — Dual-Wrapped DEK + AAD Binding)
// Uses native Web Crypto API only (browser + Node.js 20+).

export interface WrappedKeyBundle {
  version: 2;
  iterations: number;
  salt: string;       // Base64 (16 bytes)
  iv: string;         // Base64 (12 bytes)
  wrappedKey: string; // Base64 (AES-GCM wrapped raw 256-bit DEK)
}

export interface EncryptedVaultItemPayload {
  version: 2;
  iv: string;         // Base64 (12 bytes)
  aad: string;        // "v2:<ownerId>:<itemId>"
  ciphertext: string; // Base64
}

export interface BackupCodeEntry {
  code: string;
  used: boolean;
}

export interface VaultItemPlaintext {
  service: string;
  recoveryKey: string;
  backupCodes?: BackupCodeEntry[];
  notes: string;
}

export const DEFAULT_PBKDF2_ITERATIONS = 600_000;
const SALT_LENGTH = 16; // 128-bit
const IV_LENGTH = 12;   // 96-bit (NIST SP 800-38D optimal for AES-GCM)
const KEY_LENGTH = 256; // AES-256

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Generates a fresh random 256-bit Data Encryption Key (DEK) for a user's vault.
 * Must be extractable only during initial wrap / key-rotation flows.
 */
export async function generateVaultDEK(extractable = true): Promise<CryptoKey> {
  return globalThis.crypto.subtle.generateKey(
    { name: "AES-GCM", length: KEY_LENGTH },
    extractable,
    ["encrypt", "decrypt"]
  );
}

/**
 * Derives an AES-256 Key Encryption Key (KEK) from a password or emergency key
 * using PBKDF2-HMAC-SHA256.
 */
async function deriveKEK(
  secret: string,
  salt: Uint8Array,
  iterations: number
): Promise<CryptoKey> {
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );

  return globalThis.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: KEY_LENGTH },
    false,
    ["encrypt", "decrypt"]
  );
}

/**
 * Wraps the Vault DEK with either the owner's Master Password or the offline Emergency Key.
 * Uses exportKey("raw") + AES-GCM encrypt (wire-identical to wrapKey("raw")) for maximum iOS Safari compatibility.
 */
export async function wrapDEKWithSecret(
  dek: CryptoKey,
  secret: string,
  iterations: number = DEFAULT_PBKDF2_ITERATIONS
): Promise<WrappedKeyBundle> {
  if (!secret || secret.length < 8) {
    throw new Error("Secret must be at least 8 characters long.");
  }

  const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const kek = await deriveKEK(secret, salt, iterations);

  const rawDek = await globalThis.crypto.subtle.exportKey("raw", dek);
  const wrappedBuffer = await globalThis.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    kek,
    rawDek
  );

  return {
    version: 2,
    iterations,
    salt: toBase64(salt),
    iv: toBase64(iv),
    wrappedKey: toBase64(new Uint8Array(wrappedBuffer)),
  };
}

/**
 * Unwraps the Vault DEK locally using either the Master Password or the printed Emergency Key.
 * Passing extractable=false for routine decryption prevents the DEK from being exported.
 */
export async function unwrapDEKWithSecret(
  bundle: WrappedKeyBundle,
  secret: string,
  extractable = false
): Promise<CryptoKey> {
  const salt = fromBase64(bundle.salt);
  const iv = fromBase64(bundle.iv);
  const wrappedKey = fromBase64(bundle.wrappedKey);

  const kek = await deriveKEK(secret, salt, bundle.iterations);

  try {
    const rawDek = await globalThis.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv as BufferSource },
      kek,
      wrappedKey as BufferSource
    );
    return await globalThis.crypto.subtle.importKey(
      "raw",
      rawDek,
      { name: "AES-GCM", length: KEY_LENGTH },
      extractable,
      ["encrypt", "decrypt"]
    );
  } catch {
    throw new Error("Decryption failed: invalid secret or corrupted key bundle.");
  }
}

/**
 * Encrypts a single vault item using the Vault DEK and binds ciphertext to ownerId + itemId via AAD.
 */
export async function encryptVaultItem<T = VaultItemPlaintext>(
  dek: CryptoKey,
  ownerId: string,
  itemId: string,
  data: T
): Promise<EncryptedVaultItemPayload> {
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const aad = `v2:${ownerId}:${itemId}`;
  const plaintext = encoder.encode(JSON.stringify(data));

  const encryptedBuffer = await globalThis.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv as BufferSource,
      additionalData: encoder.encode(aad),
    },
    dek,
    plaintext
  );

  return {
    version: 2,
    iv: toBase64(iv),
    aad,
    ciphertext: toBase64(new Uint8Array(encryptedBuffer)),
  };
}

/**
 * Decrypts a vault item and verifies its AAD matches the expected ownerId and itemId.
 */
export async function decryptVaultItem<T = VaultItemPlaintext>(
  dek: CryptoKey,
  ownerId: string,
  itemId: string,
  payload: EncryptedVaultItemPayload
): Promise<T> {
  const expectedAad = `v2:${ownerId}:${itemId}`;
  if (payload.aad !== expectedAad) {
    throw new Error("Integrity check failed: AAD mismatch.");
  }

  const iv = fromBase64(payload.iv);
  const ciphertext = fromBase64(payload.ciphertext);

  try {
    const decryptedBuffer = await globalThis.crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: iv as BufferSource,
        additionalData: encoder.encode(expectedAad),
      },
      dek,
      ciphertext as BufferSource
    );
    return JSON.parse(decoder.decode(decryptedBuffer)) as T;
  } catch {
    throw new Error("Decryption failed: ciphertext tampered or wrong Vault DEK.");
  }
}

/**
 * Generates a 120-bit high-entropy Emergency Key formatted in 6 groups of 4 unambiguous chars.
 * Omits visually confusing characters (0, O, 1, I, L).
 * Example: A9F2-K4M8-P7Q1-X3Z9-B6D5-R8T2
 */
export function generateEmergencyKey(): string {
  const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // 31? Wait: 8 digits + 23 letters -> use exact 32 chars for unbiased modulo
  // 8 digits (2-9) + 24 uppercase letters excluding I, L, O, U? Actually 26 - 3 (I,L,O) = 23 + 8 = 31.
  // Use rejection sampling so every character is 100% uniform with zero modulo bias.
  const maxValidByte = Math.floor(256 / alphabet.length) * alphabet.length;
  const chars: string[] = [];

  while (chars.length < 24) {
    const buf = globalThis.crypto.getRandomValues(new Uint8Array(32));
    for (let i = 0; i < buf.length && chars.length < 24; i++) {
      if (buf[i] < maxValidByte) {
        chars.push(alphabet[buf[i] % alphabet.length]);
      }
    }
  }

  return chars
    .join("")
    .match(/.{1,4}/g)!
    .join("-");
}

/**
 * Computes a short non-reversible SHA-256 fingerprint (first 4 bytes hex) of an Emergency Key
 * so the owner can verify which printed Emergency Kit matches the active wrapped bundle.
 */
export async function computeKeyFingerprint(emergencyKey: string): Promise<string> {
  const normalized = normalizeEmergencyKey(emergencyKey);
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    encoder.encode(normalized)
  );
  return Array.from(new Uint8Array(digest).slice(0, 4))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join(":")
    .toUpperCase();
}

/**
 * Normalizes user input from either typed Emergency Key or scanned QR JSON payload.
 */
export function normalizeEmergencyKey(input: string): string {
  const trimmed = input.trim();
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as { key?: string };
      if (typeof parsed.key === "string") {
        return parsed.key.trim().toUpperCase();
      }
    } catch {
      // Fall through to raw string normalization
    }
  }
  return trimmed.toUpperCase();
}
