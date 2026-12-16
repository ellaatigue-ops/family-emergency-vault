// lib/emergency-token.ts
// Time-bounded HMAC-SHA256 tokens for two-step POST emergency request rejection.
import crypto from "crypto";

function getSecret(): string {
  const secret = process.env.EMERGENCY_TOKEN_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "EMERGENCY_TOKEN_SECRET must be configured with at least 32 characters."
    );
  }
  return secret;
}

export interface SignedRejectParams {
  requestId: string;
  exp: number; // Unix timestamp in seconds
  token: string;
}

/**
 * Signs a time-bounded rejection token tied to requestId and expiration timestamp.
 */
export function signRejectToken(
  requestId: string,
  expiresAtUnixSec: number,
  secretOverride?: string
): SignedRejectParams {
  const secret = secretOverride ?? getSecret();
  const payload = `${requestId}:${expiresAtUnixSec}`;
  const token = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  return { requestId, exp: expiresAtUnixSec, token };
}

/**
 * Verifies the HMAC signature in constant time and checks token expiration.
 */
export function verifyRejectToken(
  requestId: string,
  expiresAtUnixSec: number,
  token: string,
  nowUnixSec: number = Math.floor(Date.now() / 1000),
  secretOverride?: string
): boolean {
  if (!requestId || !token || !Number.isFinite(expiresAtUnixSec)) {
    return false;
  }

  if (expiresAtUnixSec < nowUnixSec) {
    return false;
  }

  // Must be a valid 64-char hex SHA-256 digest
  if (!/^[0-9a-f]{64}$/i.test(token)) {
    return false;
  }

  const expected = signRejectToken(requestId, expiresAtUnixSec, secretOverride).token;
  const expectedBuf = Buffer.from(expected, "hex");
  const receivedBuf = Buffer.from(token, "hex");

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
