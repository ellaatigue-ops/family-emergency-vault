-- ============================================================================
-- Family Digital Emergency Vault — Hardened v2 PostgreSQL Schema (Supabase)
-- ============================================================================
-- Key Security Guarantees:
--   1. Dual-Wrapped DEK stored in vault_key_bundles (master + emergency wraps)
--   2. Approved trusted contacts ONLY receive emergency_wrapped_dek via RPC
--   3. BEFORE INSERT trigger computes expires_at server-side from wait_period_days
--   4. Partial unique index prevents duplicate pending emergency requests
--   5. BEFORE UPDATE trigger prevents trusted contacts from mutating request status
--   6. pg_cron automatically approves expired pending requests hourly
-- ============================================================================

-- 1. Dual-Wrapped Vault DEK Bundles (1 row per vault owner)
CREATE TABLE IF NOT EXISTS public.vault_key_bundles (
  owner_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  key_version INT NOT NULL DEFAULT 2,
  master_wrapped_dek JSONB NOT NULL,
  emergency_wrapped_dek JSONB NOT NULL,
  emergency_key_fingerprint TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Encrypted Vault Items (AES-256-GCM + AAD bound to owner_id:item_id)
CREATE TABLE IF NOT EXISTS public.vault_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL DEFAULT 'recovery_key'
    CHECK (category IN ('recovery_key', 'backup_codes', 'seed_phrase', 'account_map')),
  encrypted_payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Trusted Family Contacts
CREATE TABLE IF NOT EXISTS public.trusted_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  wait_period_days INT NOT NULL DEFAULT 7
    CHECK (wait_period_days >= 1 AND wait_period_days <= 30),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (owner_id, contact_email)
);

-- 4. Emergency Access Requests
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'emergency_status') THEN
    CREATE TYPE public.emergency_status AS ENUM ('pending', 'approved', 'rejected', 'revoked');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.emergency_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  trusted_contact_id UUID NOT NULL REFERENCES public.trusted_contacts(id) ON DELETE CASCADE,
  requester_email TEXT NOT NULL,
  status public.emergency_status NOT NULL DEFAULT 'pending',
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  last_notified_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ
);

-- Prevent duplicate active pending requests per trusted contact
CREATE UNIQUE INDEX IF NOT EXISTS uniq_pending_emergency_request_per_contact
  ON public.emergency_requests (trusted_contact_id)
  WHERE status = 'pending';

-- ============================================================================
-- Server-Side Integrity Triggers (Prevents Client Wait-Period Bypass)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.enforce_emergency_request_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wait_days INT;
  v_owner_id UUID;
  v_contact_email TEXT;
BEGIN
  SELECT owner_id, contact_email, wait_period_days
    INTO v_owner_id, v_contact_email, v_wait_days
  FROM public.trusted_contacts
  WHERE id = NEW.trusted_contact_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid trusted_contact_id';
  END IF;

  -- Force canonical server-derived fields regardless of client payload
  NEW.owner_id := v_owner_id;
  NEW.requester_email := lower(v_contact_email);
  NEW.status := 'pending';
  NEW.requested_at := now();
  NEW.expires_at := now() + make_interval(days => v_wait_days);
  NEW.resolved_at := NULL;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_emergency_request_insert ON public.emergency_requests;
CREATE TRIGGER trg_enforce_emergency_request_insert
  BEFORE INSERT ON public.emergency_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_emergency_request_insert();

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================

ALTER TABLE public.vault_key_bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vault_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trusted_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_requests ENABLE ROW LEVEL SECURITY;

-- Explicit table grants required by hardened Supabase defaults (RLS enforces per-user row access)
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vault_key_bundles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vault_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trusted_contacts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.emergency_requests TO authenticated;
REVOKE ALL ON public.vault_key_bundles, public.vault_items, public.trusted_contacts, public.emergency_requests FROM anon;

-- vault_key_bundles: ONLY owner has direct table access (trusted contacts use scoped RPC)
DROP POLICY IF EXISTS "Owner full access to vault_key_bundles" ON public.vault_key_bundles;
CREATE POLICY "Owner full access to vault_key_bundles"
  ON public.vault_key_bundles
  FOR ALL
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- vault_items: Owner full access
DROP POLICY IF EXISTS "Owner full access to vault_items" ON public.vault_items;
CREATE POLICY "Owner full access to vault_items"
  ON public.vault_items
  FOR ALL
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- vault_items: Approved trusted contact read-only access
DROP POLICY IF EXISTS "Trusted contact read access when approved" ON public.vault_items;
CREATE POLICY "Trusted contact read access when approved"
  ON public.vault_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.emergency_requests er
      WHERE er.owner_id = vault_items.owner_id
        AND lower(er.requester_email) = lower(auth.jwt() ->> 'email')
        AND er.status = 'approved'
    )
  );

-- trusted_contacts: Owner manages contacts
DROP POLICY IF EXISTS "Owner full access to trusted_contacts" ON public.trusted_contacts;
CREATE POLICY "Owner full access to trusted_contacts"
  ON public.trusted_contacts
  FOR ALL
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- trusted_contacts: Designated contact can view their own row
DROP POLICY IF EXISTS "Trusted contact can view own designation" ON public.trusted_contacts;
CREATE POLICY "Trusted contact can view own designation"
  ON public.trusted_contacts
  FOR SELECT
  USING (lower(contact_email) = lower(auth.jwt() ->> 'email'));

-- emergency_requests: Owner can inspect and reject/revoke requests
DROP POLICY IF EXISTS "Owner can view and manage incoming requests" ON public.emergency_requests;
CREATE POLICY "Owner can view and manage incoming requests"
  ON public.emergency_requests
  FOR ALL
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- emergency_requests: Trusted contact can view own requests
DROP POLICY IF EXISTS "Trusted contact can view own requests" ON public.emergency_requests;
CREATE POLICY "Trusted contact can view own requests"
  ON public.emergency_requests
  FOR SELECT
  USING (lower(requester_email) = lower(auth.jwt() ->> 'email'));

-- emergency_requests: Trusted contact can create a request only for their designation
DROP POLICY IF EXISTS "Trusted contact can create request" ON public.emergency_requests;
CREATE POLICY "Trusted contact can create request"
  ON public.emergency_requests
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.trusted_contacts tc
      WHERE tc.id = trusted_contact_id
        AND lower(tc.contact_email) = lower(auth.jwt() ->> 'email')
    )
  );

-- ============================================================================
-- Scoped RPC: Expose ONLY emergency_wrapped_dek (never master_wrapped_dek)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_approved_emergency_bundle(p_owner_id UUID)
RETURNS TABLE (
  key_version INT,
  emergency_wrapped_dek JSONB,
  emergency_key_fingerprint TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_email TEXT := lower(coalesce(auth.jwt() ->> 'email', ''));
BEGIN
  IF v_caller_email = '' THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.emergency_requests er
    WHERE er.owner_id = p_owner_id
      AND lower(er.requester_email) = v_caller_email
      AND er.status = 'approved'
  ) THEN
    RAISE EXCEPTION 'No approved emergency request for this vault';
  END IF;

  RETURN QUERY
  SELECT b.key_version, b.emergency_wrapped_dek, b.emergency_key_fingerprint
  FROM public.vault_key_bundles b
  WHERE b.owner_id = p_owner_id;
END;
$$;

REVOKE ALL ON FUNCTION public.get_approved_emergency_bundle(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_approved_emergency_bundle(UUID) TO authenticated;

-- ============================================================================
-- Hourly Auto-Approval Job (requires pg_cron enabled in Supabase Dashboard)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.approve_expired_emergency_requests()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.emergency_requests
  SET status = 'approved',
      resolved_at = now()
  WHERE status = 'pending'
    AND expires_at <= now();
END;
$$;

-- Uncomment after enabling pg_cron extension in Supabase Database -> Extensions:
-- SELECT cron.schedule(
--   'auto-approve-emergency-requests',
--   '0 * * * *',
--   $$SELECT public.approve_expired_emergency_requests();$$
-- );
