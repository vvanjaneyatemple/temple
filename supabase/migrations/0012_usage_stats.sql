-- 0012 Usage summary for the public Usage dashboard (/te/usage, /en/usage — no login).
-- Returns live database size and Supabase Storage usage in a single call.
-- Only aggregate sizes/counts are exposed; no row-level data.

create or replace function public.get_usage_summary()
returns jsonb
language sql
stable
security definer
set search_path = public, storage, pg_temp
as $$
  select jsonb_build_object(
    'database_bytes', pg_database_size(current_database()),
    'storage_bytes', coalesce((
      select sum(coalesce((metadata ->> 'size')::bigint, 0))
      from storage.objects
      where bucket_id = 'gallery'
    ), 0),
    'storage_objects', coalesce((
      select count(*)
      from storage.objects
      where bucket_id = 'gallery'
    ), 0)
  );
$$;

revoke all on function public.get_usage_summary() from public;
grant execute on function public.get_usage_summary() to anon, authenticated;
