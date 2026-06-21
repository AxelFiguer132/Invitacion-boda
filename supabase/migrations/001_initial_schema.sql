-- 001_initial_schema.sql
-- Base schema for the wedding invitation MVP.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'event_status_enum') then
    create type public.event_status_enum as enum ('draft', 'published', 'archived');
  end if;

  if not exists (select 1 from pg_type where typname = 'invitation_status_enum') then
    create type public.invitation_status_enum as enum ('pending', 'confirmed', 'expired');
  end if;

  if not exists (select 1 from pg_type where typname = 'venue_type_enum') then
    create type public.venue_type_enum as enum ('ceremony', 'reception');
  end if;
end $$;

create table if not exists public.wedding_events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  couple_names text not null,
  wedding_datetime timestamptz not null,
  rsvp_deadline timestamptz not null,
  timezone text not null default 'America/Mexico_City',
  status public.event_status_enum not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (rsvp_deadline < wedding_datetime)
);

create table if not exists public.event_settings (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null unique references public.wedding_events(id) on delete cascade,
  contact_name text not null,
  contact_whatsapp text not null,
  share_title text,
  share_description text,
  share_image_path text,
  primary_color text,
  secondary_color text,
  show_countdown boolean not null default true,
  show_story boolean not null default true,
  show_gallery boolean not null default true,
  show_video boolean not null default true,
  show_agenda boolean not null default true,
  show_dress_code boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.event_hero_content (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null unique references public.wedding_events(id) on delete cascade,
  hero_image_path text not null,
  welcome_message text not null,
  main_video_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.event_dress_code (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null unique references public.wedding_events(id) on delete cascade,
  title text not null,
  description text not null,
  reference_image_path text,
  adults_only boolean not null default true,
  adults_only_message text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.event_venues (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.wedding_events(id) on delete cascade,
  venue_type public.venue_type_enum not null,
  name text not null,
  address text not null,
  maps_url text not null,
  start_time time not null,
  cover_image_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, venue_type)
);

create table if not exists public.event_schedule_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.wedding_events(id) on delete cascade,
  order_index integer not null,
  event_time time not null,
  title text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, order_index)
);

create table if not exists public.event_story_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.wedding_events(id) on delete cascade,
  order_index integer not null,
  title text not null,
  description text not null,
  image_path text,
  event_date date,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, order_index)
);

create table if not exists public.event_gallery_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.wedding_events(id) on delete cascade,
  order_index integer not null,
  image_path text not null,
  caption text,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, order_index)
);

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.wedding_events(id) on delete cascade,
  invite_code text not null unique,
  visible_name text not null,
  max_guests smallint not null check (max_guests >= 1 and max_guests <= 15),
  status public.invitation_status_enum not null default 'pending',
  opened_at timestamptz,
  confirmed_at timestamptz,
  locale text not null default 'es-MX',
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rsvp_guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  full_name text not null,
  is_confirmed boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (char_length(trim(full_name)) >= 3)
);

create table if not exists public.rsvp_audit_logs (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  action text not null,
  payload jsonb not null default '{}'::jsonb,
  actor_type text not null default 'guest',
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_action_logs (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references public.admin_users(id) on delete cascade,
  action text not null,
  entity text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_wedding_events_status on public.wedding_events(status);
create index if not exists idx_invitations_event_status on public.invitations(event_id, status) where deleted_at is null;
create index if not exists idx_invitations_event_deleted on public.invitations(event_id, deleted_at);
create index if not exists idx_rsvp_guests_invitation on public.rsvp_guests(invitation_id);
create index if not exists idx_rsvp_audit_logs_invitation_created on public.rsvp_audit_logs(invitation_id, created_at desc);
create index if not exists idx_schedule_event_order on public.event_schedule_items(event_id, order_index);
create index if not exists idx_story_event_order on public.event_story_items(event_id, order_index) where deleted_at is null;
create index if not exists idx_gallery_event_order on public.event_gallery_items(event_id, order_index) where deleted_at is null;

create or replace trigger tr_wedding_events_updated_at
before update on public.wedding_events
for each row execute procedure public.set_updated_at();

create or replace trigger tr_event_settings_updated_at
before update on public.event_settings
for each row execute procedure public.set_updated_at();

create or replace trigger tr_event_hero_content_updated_at
before update on public.event_hero_content
for each row execute procedure public.set_updated_at();

create or replace trigger tr_event_dress_code_updated_at
before update on public.event_dress_code
for each row execute procedure public.set_updated_at();

create or replace trigger tr_event_venues_updated_at
before update on public.event_venues
for each row execute procedure public.set_updated_at();

create or replace trigger tr_event_schedule_items_updated_at
before update on public.event_schedule_items
for each row execute procedure public.set_updated_at();

create or replace trigger tr_event_story_items_updated_at
before update on public.event_story_items
for each row execute procedure public.set_updated_at();

create or replace trigger tr_event_gallery_items_updated_at
before update on public.event_gallery_items
for each row execute procedure public.set_updated_at();

create or replace trigger tr_invitations_updated_at
before update on public.invitations
for each row execute procedure public.set_updated_at();

create or replace trigger tr_rsvp_guests_updated_at
before update on public.rsvp_guests
for each row execute procedure public.set_updated_at();

create or replace trigger tr_admin_users_updated_at
before update on public.admin_users
for each row execute procedure public.set_updated_at();
