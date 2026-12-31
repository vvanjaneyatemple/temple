-- 0010 Panchangam Overrides: optional per-date temple overrides and special vratam/festival notes.
-- The website calculates daily Panchangam astronomically for Hyderabad by default;
-- temple admins can override specific fields or add festival/pooja notes for any date.

create table if not exists public.panchangam_overrides (
  id uuid primary key default gen_random_uuid(),
  panchangam_date date not null unique,
  tithi_te text,
  tithi_en text,
  nakshatra_te text,
  nakshatra_en text,
  masa_te text,
  masa_en text,
  festival_te text,
  festival_en text,
  notes_te text,
  notes_en text,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.admin_profiles(id)
);

create index if not exists idx_panchangam_overrides_date
  on public.panchangam_overrides (panchangam_date desc);

alter table public.panchangam_overrides enable row level security;

grant select on public.panchangam_overrides to anon;
grant select, insert, update, delete on public.panchangam_overrides to authenticated;

create policy panchangam_overrides_public_read on public.panchangam_overrides
  for select to anon, authenticated
  using (status = 'published');

create policy panchangam_overrides_admin_read on public.panchangam_overrides
  for select to authenticated
  using (private.is_active_admin());

create policy panchangam_overrides_admin_write on public.panchangam_overrides
  for all to authenticated
  using (private.is_active_admin())
  with check (private.is_active_admin());

drop trigger if exists trg_panchangam_overrides_audit on public.panchangam_overrides;
create trigger trg_panchangam_overrides_audit
  after insert or update or delete on public.panchangam_overrides
  for each row execute function public.write_audit_log();
