-- 0007 Fix RLS helper functions:
-- 1. Grant USAGE on schema private so RLS policies can call private.* helpers.
-- 2. Mark private.* helpers SECURITY DEFINER with fixed search_path so querying
--    public.admin_profiles inside RLS policies on admin_profiles does not recurse.

grant usage on schema private to anon, authenticated;

create or replace function private.current_admin_id()
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select id from public.admin_profiles
  where auth_user_id = auth.uid() and status = 'active'
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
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
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.admin_profiles
    where auth_user_id = auth.uid()
      and status = 'active'
      and role = 'super_admin'
  )
$$;

create or replace function private.has_mfa()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
$$;

create or replace function private.is_super_admin_with_mfa()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select private.is_super_admin() and private.has_mfa()
$$;
