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
