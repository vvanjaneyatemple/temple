-- 0001 Foundation: enums, private auth helpers, updated_at trigger.
-- Design: docs/DATABASE.md

create extension if not exists pgcrypto;

create schema if not exists private;

create type public.content_status as enum ('draft', 'published', 'archived');
create type public.image_status as enum ('draft', 'pending_review', 'published', 'rejected');
create type public.upload_state as enum ('reserved', 'uploading', 'ready', 'failed');
create type public.admin_role as enum ('super_admin', 'content_admin');
create type public.admin_status as enum ('active', 'disabled');

-- Keeps updated_at current on every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Role helpers used by RLS policies. The auth claims come from the
-- caller's session token; these functions cannot be spoofed by a client.
create or replace function private.current_admin_id()
returns uuid
language sql
stable
as $$
  select id from public.admin_profiles
  where auth_user_id = auth.uid() and status = 'active'
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.admin_profiles
    where auth_user_id = auth.uid() and status = 'active'
  )
$$;

create or replace function private.is_super_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.admin_profiles
    where auth_user_id = auth.uid()
      and status = 'active'
      and role = 'super_admin'
  )
$$;

-- Supabase marks MFA-verified sessions with aal = 'aal2' in the JWT.
create or replace function private.has_mfa()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
$$;

create or replace function private.is_super_admin_with_mfa()
returns boolean
language sql
stable
as $$
  select private.is_super_admin() and private.has_mfa()
$$;
