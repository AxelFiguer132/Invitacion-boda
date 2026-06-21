-- 003_rpc_functions.sql
-- Public-safe RPC functions and admin reporting helpers.

create or replace function public.get_public_invitation(
  p_invite_code text,
  p_preview boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invitation public.invitations%rowtype;
  v_event public.wedding_events%rowtype;
  v_settings public.event_settings%rowtype;
  v_hero public.event_hero_content%rowtype;
  v_dress public.event_dress_code%rowtype;
  v_venues jsonb;
  v_schedule jsonb;
  v_story jsonb;
  v_gallery jsonb;
  v_guests jsonb;
begin
  select i.*
  into v_invitation
  from public.invitations i
  where i.invite_code = p_invite_code
    and i.deleted_at is null
  limit 1;

  if not found then
    raise exception 'INVITATION_NOT_FOUND';
  end if;

  select we.*
  into v_event
  from public.wedding_events we
  where we.id = v_invitation.event_id
  limit 1;

  if not found then
    raise exception 'EVENT_NOT_FOUND';
  end if;

  if v_event.status <> 'published' and not p_preview then
    raise exception 'EVENT_NOT_PUBLISHED';
  end if;

  if now() > v_event.rsvp_deadline and v_invitation.status <> 'expired' and not p_preview then
    update public.invitations
    set status = 'expired'::public.invitation_status_enum
    where id = v_invitation.id;

    v_invitation.status := 'expired';
  end if;

  select * into v_settings from public.event_settings where event_id = v_event.id;
  select * into v_hero from public.event_hero_content where event_id = v_event.id;
  select * into v_dress from public.event_dress_code where event_id = v_event.id;

  select coalesce(jsonb_agg(jsonb_build_object(
      'venue_type', ev.venue_type,
      'name', ev.name,
      'address', ev.address,
      'maps_url', ev.maps_url,
      'start_time', ev.start_time,
      'cover_image_path', ev.cover_image_path
    ) order by ev.venue_type), '[]'::jsonb)
  into v_venues
  from public.event_venues ev
  where ev.event_id = v_event.id;

  select coalesce(jsonb_agg(jsonb_build_object(
      'order_index', es.order_index,
      'event_time', es.event_time,
      'title', es.title,
      'description', es.description
    ) order by es.order_index), '[]'::jsonb)
  into v_schedule
  from public.event_schedule_items es
  where es.event_id = v_event.id;

  select coalesce(jsonb_agg(jsonb_build_object(
      'order_index', st.order_index,
      'title', st.title,
      'description', st.description,
      'image_path', st.image_path,
      'event_date', st.event_date
    ) order by st.order_index), '[]'::jsonb)
  into v_story
  from public.event_story_items st
  where st.event_id = v_event.id
    and st.deleted_at is null;

  select coalesce(jsonb_agg(jsonb_build_object(
      'order_index', gl.order_index,
      'image_path', gl.image_path,
      'caption', gl.caption
    ) order by gl.order_index), '[]'::jsonb)
  into v_gallery
  from public.event_gallery_items gl
  where gl.event_id = v_event.id
    and gl.deleted_at is null;

  select coalesce(jsonb_agg(jsonb_build_object(
      'full_name', rg.full_name,
      'is_confirmed', rg.is_confirmed
    ) order by rg.created_at), '[]'::jsonb)
  into v_guests
  from public.rsvp_guests rg
  where rg.invitation_id = v_invitation.id;

  return jsonb_build_object(
    'event', jsonb_build_object(
      'id', v_event.id,
      'slug', v_event.slug,
      'couple_names', v_event.couple_names,
      'wedding_datetime', v_event.wedding_datetime,
      'rsvp_deadline', v_event.rsvp_deadline,
      'timezone', v_event.timezone,
      'status', v_event.status
    ),
    'invitation', jsonb_build_object(
      'id', v_invitation.id,
      'invite_code', v_invitation.invite_code,
      'visible_name', v_invitation.visible_name,
      'max_guests', v_invitation.max_guests,
      'status', v_invitation.status,
      'opened_at', v_invitation.opened_at,
      'confirmed_at', v_invitation.confirmed_at
    ),
    'settings', to_jsonb(v_settings),
    'hero', to_jsonb(v_hero),
    'dress_code', to_jsonb(v_dress),
    'venues', v_venues,
    'schedule', v_schedule,
    'story', v_story,
    'gallery', v_gallery,
    'rsvp_guests', v_guests
  );
end;
$$;

create or replace function public.mark_invitation_opened(
  p_invite_code text,
  p_ip inet default null,
  p_user_agent text default null,
  p_preview boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invitation_id uuid;
begin
  if p_preview then
    return;
  end if;

  select id into v_invitation_id
  from public.invitations
  where invite_code = p_invite_code
    and deleted_at is null
  limit 1;

  if not found then
    raise exception 'INVITATION_NOT_FOUND';
  end if;

  update public.invitations
  set opened_at = coalesce(opened_at, now())
  where id = v_invitation_id;

  insert into public.rsvp_audit_logs (invitation_id, action, payload, actor_type, ip_address, user_agent)
  values (
    v_invitation_id,
    'opened_invitation',
    jsonb_build_object('invite_code', p_invite_code),
    'guest',
    p_ip,
    p_user_agent
  );
end;
$$;

create or replace function public.upsert_invitation_rsvp(
  p_invite_code text,
  p_guest_names text[],
  p_ip inet default null,
  p_user_agent text default null,
  p_preview boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invitation public.invitations%rowtype;
  v_event public.wedding_events%rowtype;
  v_guest_count integer;
  v_clean_name text;
begin
  select i.*
  into v_invitation
  from public.invitations i
  where i.invite_code = p_invite_code
    and i.deleted_at is null
  limit 1;

  if not found then
    raise exception 'INVITATION_NOT_FOUND';
  end if;

  select * into v_event from public.wedding_events where id = v_invitation.event_id;

  if not found then
    raise exception 'EVENT_NOT_FOUND';
  end if;

  if v_event.status <> 'published' and not p_preview then
    raise exception 'EVENT_NOT_PUBLISHED';
  end if;

  if now() > v_event.rsvp_deadline then
    if not p_preview then
      update public.invitations
      set status = 'expired'::public.invitation_status_enum
      where id = v_invitation.id;
    end if;

    raise exception 'RSVP_DEADLINE_EXPIRED';
  end if;

  v_guest_count := coalesce(array_length(p_guest_names, 1), 0);

  if v_guest_count < 0 then
    raise exception 'INVALID_GUEST_COUNT';
  end if;

  if v_guest_count > v_invitation.max_guests then
    raise exception 'MAX_GUESTS_EXCEEDED';
  end if;

  if p_preview then
    return jsonb_build_object(
      'ok', true,
      'preview', true,
      'status', case when v_guest_count > 0 then 'confirmed' else 'pending' end,
      'guest_count', v_guest_count
    );
  end if;

  delete from public.rsvp_guests
  where invitation_id = v_invitation.id;

  if v_guest_count > 0 then
    foreach v_clean_name in array p_guest_names
    loop
      v_clean_name := trim(v_clean_name);

      if char_length(v_clean_name) < 3 then
        raise exception 'INVALID_GUEST_NAME';
      end if;

      insert into public.rsvp_guests (invitation_id, full_name, is_confirmed)
      values (v_invitation.id, v_clean_name, true);
    end loop;
  end if;

  update public.invitations
  set
    status = (case when v_guest_count > 0 then 'confirmed' else 'pending' end)::public.invitation_status_enum,
    confirmed_at = case when v_guest_count > 0 then now() else null end
  where id = v_invitation.id;

  insert into public.rsvp_audit_logs (invitation_id, action, payload, actor_type, ip_address, user_agent)
  values (
    v_invitation.id,
    case when v_guest_count > 0 then 'updated_rsvp' else 'cleared_rsvp' end,
    jsonb_build_object(
      'invite_code', p_invite_code,
      'guest_count', v_guest_count,
      'guest_names', p_guest_names
    ),
    'guest',
    p_ip,
    p_user_agent
  );

  return jsonb_build_object(
    'ok', true,
    'preview', false,
    'status', case when v_guest_count > 0 then 'confirmed' else 'pending' end,
    'guest_count', v_guest_count
  );
end;
$$;

create or replace function public.get_dashboard_metrics(
  p_event_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total_invitations integer;
  v_confirmed_invitations integer;
  v_pending_invitations integer;
  v_total_slots integer;
  v_confirmed_people integer;
  v_pending_people integer;
  v_confirm_rate numeric;
begin
  if not public.is_admin_user() then
    raise exception 'FORBIDDEN';
  end if;

  select count(*)
  into v_total_invitations
  from public.invitations i
  where i.event_id = p_event_id
    and i.deleted_at is null;

  select count(*)
  into v_confirmed_invitations
  from public.invitations i
  where i.event_id = p_event_id
    and i.deleted_at is null
    and i.status = 'confirmed';

  select count(*)
  into v_pending_invitations
  from public.invitations i
  where i.event_id = p_event_id
    and i.deleted_at is null
    and i.status = 'pending';

  select coalesce(sum(i.max_guests), 0)
  into v_total_slots
  from public.invitations i
  where i.event_id = p_event_id
    and i.deleted_at is null;

  select count(*)
  into v_confirmed_people
  from public.rsvp_guests rg
  join public.invitations i on i.id = rg.invitation_id
  where i.event_id = p_event_id
    and i.deleted_at is null
    and rg.is_confirmed = true;

  v_pending_people := greatest(v_total_slots - v_confirmed_people, 0);

  if v_total_slots = 0 then
    v_confirm_rate := 0;
  else
    v_confirm_rate := round((v_confirmed_people::numeric / v_total_slots::numeric) * 100, 2);
  end if;

  return jsonb_build_object(
    'total_invitations', v_total_invitations,
    'confirmed_invitations', v_confirmed_invitations,
    'pending_invitations', v_pending_invitations,
    'total_slots', v_total_slots,
    'confirmed_people', v_confirmed_people,
    'pending_people', v_pending_people,
    'confirmation_rate', v_confirm_rate
  );
end;
$$;

create or replace function public.validate_publish_readiness(
  p_event_id uuid
)
returns table (
  check_key text,
  is_ready boolean,
  message text
)
language sql
security definer
set search_path = public
as $$
  with checks as (
    select 'ceremony'::text as check_key,
      exists(
        select 1 from public.event_venues ev
        where ev.event_id = p_event_id and ev.venue_type = 'ceremony'
      ) as is_ready,
      'Configura la ceremonia.'::text as message

    union all

    select 'reception',
      exists(
        select 1 from public.event_venues ev
        where ev.event_id = p_event_id and ev.venue_type = 'reception'
      ),
      'Configura la recepcion.'

    union all

    select 'hero',
      exists(
        select 1 from public.event_hero_content eh
        where eh.event_id = p_event_id
      ),
      'Configura portada y mensaje de bienvenida.'

    union all

    select 'dress_code',
      exists(
        select 1 from public.event_dress_code dc
        where dc.event_id = p_event_id
      ),
      'Configura codigo de vestimenta.'

    union all

    select 'share_meta',
      exists(
        select 1 from public.event_settings es
        where es.event_id = p_event_id
          and es.share_title is not null
          and es.share_description is not null
          and es.share_image_path is not null
      ),
      'Completa Open Graph para compartir.'
  )
  select c.check_key, c.is_ready, c.message
  from checks c;
$$;

create or replace function public.export_event_backup(
  p_event_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin_user() then
    raise exception 'FORBIDDEN';
  end if;

  return jsonb_build_object(
    'event', (select to_jsonb(we) from public.wedding_events we where we.id = p_event_id),
    'settings', (select to_jsonb(es) from public.event_settings es where es.event_id = p_event_id),
    'hero', (select to_jsonb(eh) from public.event_hero_content eh where eh.event_id = p_event_id),
    'dress_code', (select to_jsonb(dc) from public.event_dress_code dc where dc.event_id = p_event_id),
    'venues', (select coalesce(jsonb_agg(to_jsonb(ev)), '[]'::jsonb) from public.event_venues ev where ev.event_id = p_event_id),
    'schedule', (select coalesce(jsonb_agg(to_jsonb(es2) order by es2.order_index), '[]'::jsonb) from public.event_schedule_items es2 where es2.event_id = p_event_id),
    'story', (select coalesce(jsonb_agg(to_jsonb(st) order by st.order_index), '[]'::jsonb) from public.event_story_items st where st.event_id = p_event_id),
    'gallery', (select coalesce(jsonb_agg(to_jsonb(gl) order by gl.order_index), '[]'::jsonb) from public.event_gallery_items gl where gl.event_id = p_event_id),
    'invitations', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'invitation', to_jsonb(i),
        'guests', (
          select coalesce(jsonb_agg(to_jsonb(rg)), '[]'::jsonb)
          from public.rsvp_guests rg
          where rg.invitation_id = i.id
        ),
        'audit', (
          select coalesce(jsonb_agg(to_jsonb(ra) order by ra.created_at), '[]'::jsonb)
          from public.rsvp_audit_logs ra
          where ra.invitation_id = i.id
        )
      )), '[]'::jsonb)
      from public.invitations i
      where i.event_id = p_event_id
    )
  );
end;
$$;

revoke all on function public.get_public_invitation(text, boolean) from public;
revoke all on function public.mark_invitation_opened(text, inet, text, boolean) from public;
revoke all on function public.upsert_invitation_rsvp(text, text[], inet, text, boolean) from public;
revoke all on function public.get_dashboard_metrics(uuid) from public;
revoke all on function public.validate_publish_readiness(uuid) from public;
revoke all on function public.export_event_backup(uuid) from public;

grant execute on function public.get_public_invitation(text, boolean) to anon, authenticated;
grant execute on function public.mark_invitation_opened(text, inet, text, boolean) to anon, authenticated;
grant execute on function public.upsert_invitation_rsvp(text, text[], inet, text, boolean) to anon, authenticated;
grant execute on function public.get_dashboard_metrics(uuid) to authenticated;
grant execute on function public.validate_publish_readiness(uuid) to authenticated;
grant execute on function public.export_event_backup(uuid) to authenticated;
