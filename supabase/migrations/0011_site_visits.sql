-- 0011 Anonymous Site Visit Counter
-- Stores only a single aggregate integer (no IP addresses, no cookies, no personal data).

create table if not exists public.site_stats (
  id integer primary key default 1 check (id = 1),
  total_visits bigint not null default 0,
  updated_at timestamptz not null default now()
);

insert into public.site_stats (id, total_visits)
values (1, 0)
on conflict (id) do nothing;

alter table public.site_stats enable row level security;

grant select on public.site_stats to anon, authenticated;

create policy site_stats_public_read on public.site_stats
  for select to anon, authenticated
  using (true);

create or replace function public.increment_site_visits()
returns bigint
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  new_count bigint;
begin
  insert into public.site_stats (id, total_visits, updated_at)
  values (1, 1, now())
  on conflict (id) do update
    set total_visits = public.site_stats.total_visits + 1,
        updated_at = now()
  returning total_visits into new_count;

  return new_count;
end;
$$;

grant execute on function public.increment_site_visits() to anon, authenticated;
