-- Dedupe certificate claims: one row per (certificate, recipient name).
-- Run this once in the Supabase SQL editor. Safe to re-run.

-- 1) Remove existing duplicates, keeping the earliest claim per name.
delete from public.certificate_claims a
using public.certificate_claims b
where a.certificate_id = b.certificate_id
  and lower(a.recipient_name) = lower(b.recipient_name)
  and (a.claimed_at, a.id) > (b.claimed_at, b.id);

-- 2) Enforce uniqueness going forward (case-insensitive on the name).
create unique index if not exists certificate_claims_cert_name_uniq
  on public.certificate_claims (certificate_id, lower(recipient_name));
