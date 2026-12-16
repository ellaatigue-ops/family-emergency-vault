# Family Digital Emergency Vault (Hardened v2 MVP)

Zero-Knowledge recovery key vault with **Dual-Wrapped DEK** envelope encryption, an **offline Printable A4 Emergency Kit**, **server-enforced time-delayed family access**, and built-in multi-language support (**English default** + French, Arabic RTL, Spanish).

## Key Security Architecture Highlights
- **Envelope Encryption (`lib/crypto.ts`)**: Each vault generates a random 256-bit `DEK` (`AES-256-GCM`). Items are encrypted locally with AAD binding (`v2:<ownerId>:<itemId>`). The `DEK` is wrapped twice using `PBKDF2-SHA256` (600,000 iterations): once with the owner's Master Password and once with the 120-bit offline printed Emergency Key.
- **Instant Key Rotation**: Rotating the printed Emergency Kit re-wraps the single 32-byte `DEK` without re-encrypting any stored items.
- **Server-Enforced Waiting Period (`supabase/schema.sql`)**: A PostgreSQL `BEFORE INSERT` trigger computes `expires_at` strictly from `trusted_contacts.wait_period_days`, eliminating client-side bypasses.
- **Scoped Emergency RPC**: Approved trusted contacts call `get_approved_emergency_bundle(owner_id)` which returns only `emergency_wrapped_dek` — never `master_wrapped_dek`.
- **Two-Step `POST` Rejection (`app/emergency/reject/page.tsx`)**: Email alert links open a read-only confirmation screen (`Referrer-Policy: no-referrer`) and require an explicit button press (`POST /api/emergency/reject`) verified with a time-bounded `HMAC-SHA256` token — immune to automated email link scanners.
- **Authenticated Alerts (`app/api/emergency/notify/route.ts`)**: Verifies the caller's Supabase Auth Bearer JWT matches `requester_email` and enforces a 15-minute cooldown via `last_notified_at`.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase project URL, anon key, service role key, Resend API key, and a 32+ char `EMERGENCY_TOKEN_SECRET`.
3. Run `supabase/schema.sql` in your Supabase SQL Editor and enable `pg_cron` to schedule hourly auto-approval.
4. Run cryptographic & token unit tests:
   ```bash
   npm test
   ```
5. Start the dev server:
   ```bash
   npm run dev
   ```
   > Note: `/emergency-kit` works standalone and offline without configuring Supabase.
