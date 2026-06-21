-- 002_rls_policies.sql
-- Row Level Security policies for public and admin access.

create or replace function public.is_admin_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.id = auth.uid()
      and au.is_active = true
  );
$$;

revoke all on function public.is_admin_user() from public;
grant execute on function public.is_admin_user() to anon, authenticated;

create or replace function public.is_published_event(p_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.wedding_events we
    where we.id = p_event_id
      and we.status = 'published'
  );
$$;

revoke all on function public.is_published_event(uuid) from public;
grant execute on function public.is_published_event(uuid) to anon, authenticated;

alter table public.wedding_events enable row level security;
alter table public.event_settings enable row level security;
alter table public.event_hero_content enable row level security;
alter table public.event_dress_code enable row level security;
alter table public.event_venues enable row level security;
alter table public.event_schedule_items enable row level security;
alter table public.event_story_items enable row level security;
alter table public.event_gallery_items enable row level security;
alter table public.invitations enable row level security;
alter table public.rsvp_guests enable row level security;
alter table public.rsvp_audit_logs enable row level security;
alter table public.admin_users enable row level security;
alter table public.admin_action_logs enable row level security;

-- wedding_events
create policy wedding_events_public_read
on public.wedding_events
for select
to anon, authenticated
using (status = 'published');

create policy wedding_events_admin_all
on public.wedding_events
for all
to authenticated
using (public.is_admin_user())
with check (public.is_admin_user());

-- event_settings
create policy event_settings_public_read
on public.event_settings
for select
to anon, authenticated
using (public.is_published_event(event_id));

create policy event_settings_admin_all
on public.event_settings
for all
to authenticated
using (public.is_admin_user())
with check (public.is_admin_user());

-- event_hero_content
create policy event_hero_content_public_read
on public.event_hero_content
for select
to anon, authenticated
using (public.is_published_event(event_id));

create policy event_hero_content_admin_all
on public.event_hero_content
for all
to authenticated
using (public.is_admin_user())
with check (public.is_admin_user());

-- event_dress_code
create policy event_dress_code_public_read
on public.event_dress_code
for select
to anon, authenticated
using (public.is_published_event(event_id));

create policy event_dress_code_admin_all
on public.event_dress_code
for all
to authenticated
using (public.is_admin_user())
with check (public.is_admin_user());

-- event_venues
create policy event_venues_public_read
on public.event_venues
for select
to anon, authenticated
using (public.is_published_event(event_id));

create policy event_venues_admin_all
on public.event_venues
for all
to authenticated
using (public.is_admin_user())
with check (public.is_admin_user());

-- event_schedule_items
create policy event_schedule_items_public_read
on public.event_schedule_items
for select
to anon, authenticated
using (public.is_published_event(event_id));

create policy event_schedule_items_admin_all
on public.event_schedule_items
for all
to authenticated
using (public.is_admin_user())
with check (public.is_admin_user());

-- event_story_items
create policy event_story_items_public_read
on public.event_story_items
for select
to anon, authenticated
using (public.is_published_event(event_id) and deleted_at is null);

create policy event_story_items_admin_all
on public.event_story_items
for all
to authenticated
using (public.is_admin_user())
with check (public.is_admin_user());

-- event_gallery_items
create policy event_gallery_items_public_read
on public.event_gallery_items
for select
to anon, authenticated
using (public.is_published_event(event_id) and deleted_at is null);

create policy event_gallery_items_admin_all
on public.event_gallery_items
for all
to authenticated
using (public.is_admin_user())
with check (public.is_admin_user());

-- invitations
create policy invitations_admin_all
on public.invitations
for all
to authenticated
using (public.is_admin_user())
with check (public.is_admin_user());

-- rsvp_guests
create policy rsvp_guests_admin_all
on public.rsvp_guests
for all
to authenticated
using (public.is_admin_user())
with check (public.is_admin_user());

-- rsvp_audit_logs
create policy rsvp_audit_logs_admin_read
on public.rsvp_audit_logs
for select
to authenticated
using (public.is_admin_user());

create policy rsvp_audit_logs_admin_insert
on public.rsvp_audit_logs
for insert
to authenticated
with check (public.is_admin_user());

-- admin_users
create policy admin_users_self_or_admin_read
on public.admin_users
for select
to authenticated
using (id = auth.uid() or public.is_admin_user());

create policy admin_users_admin_manage
on public.admin_users
for all
to authenticated
using (public.is_admin_user())
with check (public.is_admin_user());

-- admin_action_logs
create policy admin_action_logs_admin_all
on public.admin_action_logs
for all
to authenticated
using (public.is_admin_user())
with check (public.is_admin_user());
