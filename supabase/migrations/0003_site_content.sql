-- 0003 Public site content: settings, pages, deities, poojas, calendar,
-- announcements. RLS is enabled here and tightened in 0005; policies are
-- created in 0005, so nothing is reachable until then (grants also in 0005).

-- ---------------------------------------------------------------- settings
create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null,
  setting_value jsonb not null default '{}'::jsonb,
  language text not null default 'all' check (language in ('te', 'en', 'all')),
  is_public boolean not null default false,
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index uq_site_settings_key_lang
  on public.site_settings (setting_key, language) where deleted_at is null;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();
create trigger trg_audit_site_settings
  after insert or update or delete on public.site_settings
  for each row execute function public.write_audit_log();

-- ------------------------------------------------------------------- pages
create table public.temple_pages (
  id uuid primary key default gen_random_uuid(),
  page_slug text not null,
  title_te text,
  title_en text,
  content_te text,
  content_en text,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(title_te, title_en) is not null)
);
create unique index uq_temple_pages_slug
  on public.temple_pages (page_slug) where deleted_at is null;
create trigger trg_temple_pages_updated_at
  before update on public.temple_pages
  for each row execute function public.set_updated_at();
create trigger trg_audit_temple_pages
  after insert or update or delete on public.temple_pages
  for each row execute function public.write_audit_log();

-- ----------------------------------------------------------------- deities
create table public.deities (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  name_te text,
  name_en text,
  description_te text,
  description_en text,
  image_key text,
  is_main boolean not null default false,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(name_te, name_en) is not null)
);
create unique index uq_deities_slug
  on public.deities (slug) where deleted_at is null;
create trigger trg_deities_updated_at
  before update on public.deities
  for each row execute function public.set_updated_at();
create trigger trg_audit_deities
  after insert or update or delete on public.deities
  for each row execute function public.write_audit_log();

------------------------------------------------------------ poojas & hours
create table public.pooja_schedule (
  id uuid primary key default gen_random_uuid(),
  pooja_name_te text,
  pooja_name_en text,
  description_te text,
  description_en text,
  kind text not null default 'daily' check (kind in ('daily', 'special')),
  days_of_week smallint[],
  special_date date,
  start_time time,
  end_time time,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(pooja_name_te, pooja_name_en) is not null),
  check (kind = 'daily' or special_date is not null),
  check (days_of_week is null or days_of_week <@ array[0,1,2,3,4,5,6]::smallint[])
);
create trigger trg_pooja_schedule_updated_at
  before update on public.pooja_schedule
  for each row execute function public.set_updated_at();
create trigger trg_audit_pooja_schedule
  after insert or update or delete on public.pooja_schedule
  for each row execute function public.write_audit_log();

-- One row per weekday (0 = Sunday .. 6 = Saturday): temple opening hours.
create table public.weekly_opening_hours (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null unique check (weekday between 0 and 6),
  morning_open time not null,
  morning_close time not null,
  evening_open time not null,
  evening_close time not null,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (morning_open < morning_close and evening_open < evening_close)
);
create trigger trg_weekly_opening_hours_updated_at
  before update on public.weekly_opening_hours
  for each row execute function public.set_updated_at();
create trigger trg_audit_weekly_opening_hours
  after insert or update or delete on public.weekly_opening_hours
  for each row execute function public.write_audit_log();

-- Actual dates for monthly/special poojas (Poorvabhadra, Sankatahara
-- Chathurthi, ...), entered by an admin each year from the panchangam.
create table public.pooja_dates (
  id uuid primary key default gen_random_uuid(),
  pooja_id uuid not null references public.pooja_schedule (id) on delete cascade,
  pooja_date date not null,
  note_te text,
  note_en text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (pooja_id, pooja_date)
);
create trigger trg_pooja_dates_updated_at
  before update on public.pooja_dates
  for each row execute function public.set_updated_at();
create trigger trg_audit_pooja_dates
  after insert or update or delete on public.pooja_dates
  for each row execute function public.write_audit_log();

-- ---------------------------------------------------------------- calendar
create table public.festivals (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  name_te text,
  name_en text,
  description_te text,
  description_en text,
  banner_image_key text,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(name_te, name_en) is not null)
);
create unique index uq_festivals_slug
  on public.festivals (slug) where deleted_at is null;
create trigger trg_festivals_updated_at
  before update on public.festivals
  for each row execute function public.set_updated_at();
create trigger trg_audit_festivals
  after insert or update or delete on public.festivals
  for each row execute function public.write_audit_log();

-- One row per year a festival is held; descriptions stay in festivals.
create table public.festival_occurrences (
  id uuid primary key default gen_random_uuid(),
  festival_id uuid not null references public.festivals (id) on delete cascade,
  year integer not null,
  start_date date,
  end_date date,
  notes_te text,
  notes_en text,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (festival_id, year),
  check (end_date is null or start_date is null or end_date >= start_date)
);
create trigger trg_festival_occurrences_updated_at
  before update on public.festival_occurrences
  for each row execute function public.set_updated_at();
create trigger trg_audit_festival_occurrences
  after insert or update or delete on public.festival_occurrences
  for each row execute function public.write_audit_log();

-- One-off events (special poojas, programmes) with a definite date/time.
create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title_te text,
  title_en text,
  description_te text,
  description_en text,
  starts_at timestamptz,
  ends_at timestamptz,
  banner_image_key text,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(title_te, title_en) is not null),
  check (ends_at is null or starts_at is null or ends_at >= starts_at)
);
create unique index uq_events_slug
  on public.events (slug) where deleted_at is null;
create trigger trg_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();
create trigger trg_audit_events
  after insert or update or delete on public.events
  for each row execute function public.write_audit_log();

------------------------------------------------------------ announcements
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title_te text,
  title_en text,
  content_te text,
  content_en text,
  start_date date not null default current_date,
  end_date date,
  is_important boolean not null default false,
  status public.content_status not null default 'draft',
  updated_by uuid references public.admin_profiles (id) on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(title_te, title_en) is not null),
  check (end_date is null or end_date >= start_date)
);
create trigger trg_announcements_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();
create trigger trg_audit_announcements
  after insert or update or delete on public.announcements
  for each row execute function public.write_audit_log();
