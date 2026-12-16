# Hardened Security Architecture — Family Digital Emergency Vault

> [!IMPORTANT]
> This architecture resolves **five critical security and cryptographic gaps** identified in the initial Gemini draft before building the interactive prototype and Next.js MVP.

---

## 1. Threat Model & Key Fixes Over the Initial Draft

| # | Vulnerability in Initial Draft | Real-World Impact | Hardened Fix |
|---|---|---|---|
| 1 | **Direct Master Password Encryption** (`vault_items` encrypted directly with `masterPassword`, while `emergencyKey` on the PDF was disconnected) | Printed Emergency Kit could **never** decrypt the vault; empty vaults accepted any password; rotating password required re-encrypting all items. | **Envelope Encryption (Dual-Wrapped DEK):** Random 256-bit `DEK` encrypts items; `DEK` is wrapped twice — once by `masterPassword`, once by `emergencyKey`. |
| 2 | **Client-Supplied `expires_at` on `INSERT`** | A malicious trusted contact could call Supabase REST directly with `expires_at = now()` and bypass the entire 7–30 day waiting period. | **PostgreSQL `BEFORE INSERT` Trigger** computes `expires_at` server-side from `trusted_contacts.wait_period_days` and forces `status = 'pending'`. |
| 3 | **State-Mutating `GET /api/emergency/reject`** | Corporate email link scanners (Safe Links, Proofpoint) pre-fetch URLs and silently reject valid emergency requests. | **Two-Step Confirmation (`GET` page → `POST` API)** with time-bounded `HMAC-SHA256` token and `Referrer-Policy: no-referrer`. |
| 4 | **Unauthenticated `/api/emergency/notify`** | Anyone with a `requestId` could trigger Resend emails repeatedly (email bombing & quota exhaustion). | **JWT Bearer Verification + Cooldown:** Verify caller owns the request via Supabase Auth JWT + enforce `last_notified_at` cooldown. |
| 5 | **Unscoped Key/Row Access & Cross-Row Replay** | Approved contact could inspect owner metadata or swap ciphertexts across rows; copied keys lingered in clipboard. | **AES-GCM AAD Binding** (`owner_id:item_id:v2`), restricted RPC exposing only `emergency_wrapped_dek` on approval, and **30s clipboard auto-clear**. |

---

## 2. Envelope Encryption (Dual-Wrapped DEK) Flow

```mermaid
flowchart TD
    MP["Owner Master Password (memorized)"] -->|"PBKDF2-SHA256 (600k iter + salt1)"| KEK1["Master KEK (AES-GCM 256)"]
    EK["Printed Emergency Key (120-bit random, QR + text)"] -->|"PBKDF2-SHA256 (600k iter + salt2)"| KEK2["Emergency KEK (AES-GCM 256)"]

    DEK["Random Vault DEK (AES-GCM 256)"] -->|"Encrypts each item + AAD"| Items["vault_items.encrypted_payload"]
    KEK1 -->|"Wraps DEK"| W1["vault_key_bundles.master_wrapped_dek"]
    KEK2 -->|"Wraps DEK"| W2["vault_key_bundles.emergency_wrapped_dek"]

    subgraph Server["Supabase PostgreSQL (Zero-Knowledge)"]
        W1
        W2
        Items
    end

    subgraph Paper["Offline A4 Emergency Kit (At Home)"]
        EK
    end
```

### Why This Achieves True 2-of-2 Split-Key Security
1. **Database breach alone is useless:** An attacker who dumps Supabase sees only `master_wrapped_dek`, `emergency_wrapped_dek`, and `vault_items` ciphertexts. Without `masterPassword` or the offline printed `emergencyKey`, AES-256-GCM decryption is computationally infeasible.
2. **Stolen paper sheet alone is useless:** Someone who finds the printed Emergency Kit in the house does not have access to the trusted contact's authenticated account, and even if they requested access, the owner receives an immediate alert and can reject it during the 7–30 day waiting period.
3. **Instant password / kit rotation:** Changing the Master Password or printing a new Emergency Kit only re-wraps the single 32-byte `DEK` in `vault_key_bundles` without touching any encrypted items.
4. **Empty vault verification:** Unlocking an empty vault immediately unwraps `master_wrapped_dek`, guaranteeing immediate rejection of wrong passwords even before the first item is added.

---

## 3. Hardened Emergency Access Sequence

```mermaid
sequenceDiagram
    actor Contact as Trusted Contact
    participant App as Next.js App
    participant DB as Supabase (RLS + Triggers)
    participant Mail as Resend Email
    actor Owner as Vault Owner

    Contact->>DB: INSERT emergency_requests (trusted_contact_id)
    Note over DB: BEFORE INSERT trigger enforces:<br/>status='pending', expires_at=now()+wait_period_days<br/>Unique partial index blocks duplicate pending requests
    App->>App: POST /api/emergency/notify (Bearer JWT)
    Note over App: Verifies JWT matches requester_email<br/>Checks 15-min notification cooldown
    App->>Mail: Send alert with /emergency/reject?id&exp&token
    Mail->>Owner: Urgent Security Alert Email

    alt Owner is safe (rejects within wait period)
        Owner->>App: GET /emergency/reject (read-only confirmation UI)
        Owner->>App: Click "Confirm Reject" -> POST /api/emergency/reject
        Note over App: Verifies HMAC(id:exp) + exp > now<br/>Atomic UPDATE WHERE status='pending'
        App->>DB: status = 'rejected'
    else No owner response after wait_period_days
        Note over DB: pg_cron (hourly) marks expired pending requests 'approved'
        Contact->>DB: RPC get_approved_emergency_bundle(owner_id)
        DB-->>Contact: emergency_wrapped_dek + encrypted vault_items
        Contact->>App: Scan QR / enter printed Emergency Key
        Note over App: Browser derives Emergency KEK -> unwraps DEK -> decrypts items locally
    end
```

---

## 4. Cryptography Specification (`lib/crypto.ts`)

| Parameter | Value | Rationale |
|---|---|---|
| **Item Cipher** | `AES-256-GCM` | Authenticated encryption (confidentiality + tamper detection). |
| **IV Size** | 96-bit (`12 bytes`), fresh CSPRNG per encryption | NIST SP 800-38D optimal IV size for GCM. |
| **AAD (Additional Authenticated Data)** | `v2:<ownerId>:<itemId>` | Prevents ciphertext substitution between users or items. |
| **KDF** | `PBKDF2-HMAC-SHA256`, `600,000` iterations, `16-byte` salt | OWASP 2023+ recommendation; native to Web Crypto API (zero external crypto dependencies). |
| **Emergency Key Entropy** | 24 symbols from 32-char unambiguous Crockford-like alphabet (`23456789ABCDEFGHJKMNPQRSTUVWXYZ`) = **120 bits of entropy** | Formatted as `XXXX-XXXX-XXXX-XXXX-XXXX-XXXX`; immune to brute force even offline, easy to type from paper without `0/O/1/I/L` confusion. |
| **Memory Hygiene** | `CryptoKey` held only in React state/ref (non-extractable after unwrap); cleared on lock, auto-lock (5 min), or tab close. | Never written to `localStorage`, `sessionStorage`, or cookies. |

---

## 5. Multi-Language (i18n) & RTL Architecture

- **Default Language:** English (`en`, LTR).
- **Supported Locales:** English (`en`), French (`fr`), Arabic (`ar`, automatic `dir="rtl"`), Spanish (`es`).
- **Persistence:** Selected locale stored in `localStorage` (`vault_locale`) and synchronized to `<html lang="..." dir="...">` immediately on switch, including inside the **Printable A4 Emergency Kit** so the owner can print the kit in the language their family reads best.
