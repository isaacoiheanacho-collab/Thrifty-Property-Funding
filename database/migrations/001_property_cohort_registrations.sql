-- Property cohort slot allocation and public registration requests.
-- Run with the deployment's PostgreSQL migration process before enabling registration.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS property_cohort_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE,
  full_name text NOT NULL,
  email text NOT NULL,
  category text NOT NULL CHECK (category IN ('tier1', 'tier2', 'tier3')),
  slot_number integer NOT NULL CHECK (slot_number BETWEEN 1 AND 100),
  tvc_spread_percent integer NOT NULL CHECK (tvc_spread_percent IN (15, 25, 35)),
  available_deposit_pence bigint NOT NULL CHECK (available_deposit_pence >= 0),
  net_monthly_income_pence bigint NOT NULL CHECK (net_monthly_income_pence >= 0),
  status text NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('pending_review', 'reserved', 'confirmed', 'declined', 'withdrawn')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- A slot can have only one live application/reservation/confirmed member.
CREATE UNIQUE INDEX IF NOT EXISTS property_cohort_one_live_slot
  ON property_cohort_registrations(category, slot_number)
  WHERE status IN ('pending_review', 'reserved', 'confirmed');

CREATE INDEX IF NOT EXISTS property_cohort_registrations_email_idx
  ON property_cohort_registrations(lower(email));

CREATE OR REPLACE FUNCTION set_property_cohort_registration_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS property_cohort_registration_updated_at
  ON property_cohort_registrations;
CREATE TRIGGER property_cohort_registration_updated_at
BEFORE UPDATE ON property_cohort_registrations
FOR EACH ROW EXECUTE FUNCTION set_property_cohort_registration_updated_at();
