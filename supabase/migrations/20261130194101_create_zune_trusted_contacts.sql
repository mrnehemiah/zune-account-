-- ZUNE Account Centre: trusted contacts
-- Contacts are private user-owned emergency contact records only.
-- They do not grant account access and are not an authentication recovery factor.

create table if not exists public.zune_trusted_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  contact_name text not null check (char_length(btrim(contact_name)) between 2 and 120),
  relationship text not null check (char_length(btrim(relationship)) between 2 and 60),
  email text,
  phone text,
  notes text,
  consent_confirmed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint zune_trusted_contacts_contact_method_check
    check (nullif(btrim(email), '') is not null or nullif(btrim(phone), '') is not null),
  constraint zune_trusted_contacts_consent_check
    check (consent_confirmed = true)
);

create index if not exists zune_trusted_contacts_user_created_idx
  on public.zune_trusted_contacts (user_id, created_at desc);

create or replace function public.zune_trusted_contacts_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists zune_trusted_contacts_updated_at on public.zune_trusted_contacts;
create trigger zune_trusted_contacts_updated_at
before update on public.zune_trusted_contacts
for each row execute function public.zune_trusted_contacts_set_updated_at();

create or replace function public.zune_trusted_contacts_limit_per_user()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  contact_count integer;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.user_id::text, 741203));
  select count(*) into contact_count
  from public.zune_trusted_contacts
  where user_id = new.user_id
    and (tg_op = 'INSERT' or id <> new.id);

  if contact_count >= 5 then
    raise exception 'A maximum of five trusted contacts is allowed per account.'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists zune_trusted_contacts_limit on public.zune_trusted_contacts;
create trigger zune_trusted_contacts_limit
before insert or update of user_id on public.zune_trusted_contacts
for each row execute function public.zune_trusted_contacts_limit_per_user();

alter table public.zune_trusted_contacts enable row level security;

drop policy if exists zune_trusted_contacts_select_own on public.zune_trusted_contacts;
create policy zune_trusted_contacts_select_own
on public.zune_trusted_contacts for select to authenticated
using (user_id = (select auth.uid()) and public.zune_current_session_valid());

drop policy if exists zune_trusted_contacts_insert_own on public.zune_trusted_contacts;
create policy zune_trusted_contacts_insert_own
on public.zune_trusted_contacts for insert to authenticated
with check (user_id = (select auth.uid()) and public.zune_current_session_valid());

drop policy if exists zune_trusted_contacts_update_own on public.zune_trusted_contacts;
create policy zune_trusted_contacts_update_own
on public.zune_trusted_contacts for update to authenticated
using (user_id = (select auth.uid()) and public.zune_current_session_valid())
with check (user_id = (select auth.uid()) and public.zune_current_session_valid());

drop policy if exists zune_trusted_contacts_delete_own on public.zune_trusted_contacts;
create policy zune_trusted_contacts_delete_own
on public.zune_trusted_contacts for delete to authenticated
using (user_id = (select auth.uid()) and public.zune_current_session_valid());

grant select, insert, update, delete on public.zune_trusted_contacts to authenticated;
