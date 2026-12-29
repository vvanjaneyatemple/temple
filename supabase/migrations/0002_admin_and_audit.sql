-- 0002 Admin profiles and immutable audit log.

create table public.admin_profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users (id) on delete cascade,
  full_name text,
  role public.admin_role not null default 'content_admin',
  status public.admin_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute function public.set_updated_at();

-- There must always be at least one active Super Admin.
create or replace function public.guard_last_super_admin()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'DELETE' then
    if old.role = 'super_admin' and old.status = 'active'
       and (select count(*) from public.admin_profiles
            where role = 'super_admin' and status = 'active') <= 1 then
      raise exception 'At least one active Super Admin must remain';
    end if;
    return old;
  end if;

  if old.role = 'super_admin' and old.status = 'active'
     and (new.role <> 'super_admin' or new.status <> 'active')
     and (select count(*) from public.admin_profiles
          where role = 'super_admin' and status = 'active') <= 1 then
    raise exception 'At least one active Super Admin must remain';
  end if;
  return new;
end;
$$;

create trigger trg_admin_profiles_guard
  before update or delete on public.admin_profiles
  for each row execute function public.guard_last_super_admin();

-- Immutable audit trail. Written by trigger in the same transaction as the
-- change itself; no role gets UPDATE/DELETE policies on this table.
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references public.admin_profiles (id) on delete set null,
  action text not null,               -- INSERT, UPDATE or DELETE
  entity_type text not null,          -- table name
  entity_id uuid,
  old_values jsonb,
  new_values jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
begin
  insert into public.audit_logs (admin_user_id, action, entity_type, entity_id, old_values, new_values)
  values (
    private.current_admin_id(),
    tg_op,
    tg_table_name,
    coalesce(new.id, old.id),
    case when tg_op = 'INSERT' then null else to_jsonb(old) end,
    case when tg_op = 'DELETE' then null else to_jsonb(new) end
  );
  return coalesce(new, old);
end;
$$;

create trigger trg_audit_admin_profiles
  after insert or update or delete on public.admin_profiles
  for each row execute function public.write_audit_log();
