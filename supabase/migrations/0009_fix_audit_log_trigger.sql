-- 0009 Fix write_audit_log() for tables without a uuid "id" column.
--
-- Bug: the original function used coalesce(new.id, old.id), which raises
-- 'record "new" has no field "id"' for gallery_image_sources (its primary
-- key is image_id) — so photo source rows (hash/filename) could never be
-- inserted. live_status.id is an integer, which also cannot cast to uuid.
-- This version extracts ids from the row jsonb and only casts values that
-- look like uuids. Safe to run over the existing function.

create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  new_json jsonb;
  old_json jsonb;
  entity_id uuid;
  uuid_pattern constant text := '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$';
begin
  if tg_op <> 'DELETE' then
    new_json := to_jsonb(new);
  end if;
  if tg_op <> 'INSERT' then
    old_json := to_jsonb(old);
  end if;

  entity_id := coalesce(
    case when new_json->>'id' ~ uuid_pattern then (new_json->>'id')::uuid end,
    case when old_json->>'id' ~ uuid_pattern then (old_json->>'id')::uuid end,
    case when new_json->>'image_id' ~ uuid_pattern then (new_json->>'image_id')::uuid end,
    case when old_json->>'image_id' ~ uuid_pattern then (old_json->>'image_id')::uuid end
  );

  insert into public.audit_logs (admin_user_id, action, entity_type, entity_id, old_values, new_values)
  values (
    private.current_admin_id(),
    tg_op,
    tg_table_name,
    entity_id,
    old_json,
    new_json
  );
  return coalesce(new, old);
end;
$$;
