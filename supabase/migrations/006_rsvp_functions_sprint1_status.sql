-- 006_rsvp_functions_sprint1_status.sql
-- Aligns RSVP functions with Sprint 1 invitation statuses.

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

  if v_invitation.status = 'disabled' then
    raise exception 'INVITATION_DISABLED';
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

  if now() > v_event.rsvp_deadline and v_invitation.status <> 'expired' and v_invitation.status <> 'disabled' and not p_preview then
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
  set
    opened_at = coalesce(opened_at, now()),
    status = case
      when status in ('draft'::public.invitation_status_enum, 'sent'::public.invitation_status_enum) then 'opened'::public.invitation_status_enum
      else status
    end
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

  if v_invitation.status = 'disabled' then
    raise exception 'INVITATION_DISABLED';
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
      set status = 'expired'
      where id = v_invitation.id;
    end if;

    raise exception 'RSVP_DEADLINE_EXPIRED';
  end if;

  v_guest_count := coalesce(array_length(p_guest_names, 1), 0);

  if v_guest_count > v_invitation.max_guests then
    raise exception 'MAX_GUESTS_EXCEEDED';
  end if;

  if p_preview then
    return jsonb_build_object(
      'ok', true,
      'preview', true,
      'status', case when v_guest_count > 0 then 'confirmed' else 'opened' end,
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
    status = (case when v_guest_count > 0 then 'confirmed' else 'opened' end)::public.invitation_status_enum,
    opened_at = coalesce(opened_at, now()),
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
    'status', case when v_guest_count > 0 then 'confirmed' else 'opened' end,
    'guest_count', v_guest_count
  );
end;
$$;
