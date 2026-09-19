-- Run everything in this file in your Supabase SQL editor, in order.

-- Required for password hashing
create extension if not exists pgcrypto;

-- Certificates table
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  image_path text not null,
  image_width integer not null,
  image_height integer not null,
  field_x numeric not null default 50,
  field_y numeric not null default 50,
  font_family text not null default 'Helvetica',
  font_size integer not null default 32,
  font_color text not null default '#000000',
  text_align text not null default 'center' check (text_align in ('left','center','right')),
  status text not null default 'draft' check (status in ('draft','published')),
  passcode_protected boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists certificates_owner_id_idx on public.certificates(owner_id);
create index if not exists certificates_status_idx on public.certificates(status);

-- Claims table
create table if not exists public.certificate_claims (
  id uuid primary key default gen_random_uuid(),
  certificate_id uuid not null references public.certificates(id) on delete cascade,
  recipient_name text not null,
  claimed_at timestamptz not null default now()
);

create index if not exists certificate_claims_certificate_id_idx on public.certificate_claims(certificate_id);

-- One claim per (certificate, recipient name) — retries / double downloads must not duplicate claims.
create unique index if not exists certificate_claims_cert_name_uniq on public.certificate_claims(certificate_id, lower(recipient_name));

-- Passcodes table
create table if not exists public.certificate_passcodes (
  certificate_id uuid primary key references public.certificates(id) on delete cascade,
  passcode_hash text not null,
  updated_at timestamptz not null default now()
);

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists certificates_set_updated_at on public.certificates;
create trigger certificates_set_updated_at
before update on public.certificates
for each row execute function public.set_updated_at();

-- Row-level security
alter table public.certificates enable row level security;
alter table public.certificate_claims enable row level security;

drop policy if exists "Owners manage their own certificates" on public.certificates;
create policy "Owners manage their own certificates"
on public.certificates
for all
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

drop policy if exists "Public can view published certificates" on public.certificates;
create policy "Public can view published certificates"
on public.certificates
for select
using (status = 'published');

drop policy if exists "Anyone can claim a published certificate" on public.certificate_claims;
create policy "Anyone can claim a published certificate"
on public.certificate_claims
for insert
with check (
  exists (
    select 1 from public.certificates c
    where c.id = certificate_id
    and c.status = 'published'
  )
);

drop policy if exists "Owners can view claims on their certificates" on public.certificate_claims;
create policy "Owners can view claims on their certificates"
on public.certificate_claims
for select
using (
  exists (
    select 1 from public.certificates c
    where c.id = certificate_claims.certificate_id
    and c.owner_id = auth.uid()
  )
);

alter table public.certificate_passcodes enable row level security;

drop policy if exists "Owners can set a pass for their own certificates" on public.certificate_passcodes;
create policy "Owners can set a pass for their own certificates"
on public.certificate_passcodes
for insert
with check (
  exists (
    select 1 from public.certificates c
    where c.id = certificate_id
    and c.owner_id = auth.uid()
  )
);

drop policy if exists "Owners can change the pass for their own certificates" on public.certificate_passcodes;
create policy "Owners can change the pass for their own certificates"
on public.certificate_passcodes
for update
using (
  exists (
    select 1 from public.certificates c
    where c.id = certificate_id
    and c.owner_id = auth.uid()
  )
);

-- Create storage bucket (if not exists via SQL — otherwise create in dashboard)
insert into storage.buckets (id, name, public) values ('certificate-templates', 'certificate-templates', true)
on conflict (id) do nothing;

-- Storage policies
drop policy if exists "Public read access to certificate templates" on storage.objects;
create policy "Public read access to certificate templates"
on storage.objects for select
using (bucket_id = 'certificate-templates');

drop policy if exists "Users upload only to their own folder" on storage.objects;
create policy "Users upload only to their own folder"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'certificate-templates'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users manage only their own files" on storage.objects;
create policy "Users manage only their own files"
on storage.objects for update
to authenticated
using (
  bucket_id = 'certificate-templates'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users delete only their own files" on storage.objects;
create policy "Users delete only their own files"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'certificate-templates'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Pass verification function
create or replace function public.verify_certificate_passcode(
  p_certificate_id uuid,
  p_passcode text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hash text;
  v_protected boolean;
begin
  select passcode_protected into v_protected
  from public.certificates
  where id = p_certificate_id and status = 'published';

  if v_protected is not true then
    return v_protected is false;
  end if;

  select passcode_hash into v_hash
  from public.certificate_passcodes
  where certificate_id = p_certificate_id;

  if v_hash is null then
    return false;
  end if;

  return v_hash = extensions.crypt(p_passcode, v_hash);
end;
$$;

grant execute on function public.verify_certificate_passcode(uuid, text) to anon, authenticated;

-- Set passcode function (called from admin server action)
create or replace function public.set_certificate_passcode(
  p_certificate_id uuid,
  p_passcode text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.certificate_passcodes (certificate_id, passcode_hash)
  values (p_certificate_id, extensions.crypt(p_passcode, extensions.gen_salt('bf')))
  on conflict (certificate_id)
  do update set passcode_hash = extensions.crypt(p_passcode, extensions.gen_salt('bf')), updated_at = now();
end;
$$;

grant execute on function public.set_certificate_passcode(uuid, text) to authenticated;

-- Table privileges for client roles (RLS still decides which rows are visible).
-- Newer Supabase projects don't auto-grant these to migration-created tables.
grant usage on schema public to anon, authenticated;
grant select on public.certificates to anon, authenticated;
grant insert, update, delete on public.certificates to authenticated;
grant select on public.certificate_claims to authenticated;
grant insert on public.certificate_claims to anon, authenticated;
-- certificate_passcodes: intentionally NO grants — reachable only through the
-- security definer RPCs above, so hashes never leave the database.
