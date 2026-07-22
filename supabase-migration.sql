-- Additional SQL to run after the main schema from the PRD

-- RPC to set/change a certificate passcode (called from admin's Server Action)
-- Hashes the plaintext passcode before storing it.
create or replace function public.set_certificate_passcode(
  p_certificate_id uuid,
  p_passcode textand i want u to 
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.certificate_passcodes (certificate_id, passcode_hash)
  values (p_certificate_id, crypt(p_passcode, gen_salt('bf')))
  on conflict (certificate_id)
  do update set passcode_hash = crypt(p_passcode, gen_salt('bf')), updated_at = now();
end;
$$;

grant execute on function public.set_certificate_passcode(uuid, text) to authenticated;
