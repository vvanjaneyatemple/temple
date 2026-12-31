-- 0013 Allow public visitors to see upcoming published announcements (not just ones where start_date <= today).
-- Announcements remain visible through the end of their event day (end_date or start_date) in IST.

drop policy if exists announcements_public_read on public.announcements;

create policy announcements_public_read on public.announcements
  for select to anon, authenticated
  using (
    status = 'published'
    and deleted_at is null
    and coalesce(end_date, start_date, date '9999-12-31') >= (now() at time zone 'Asia/Kolkata')::date
  );
