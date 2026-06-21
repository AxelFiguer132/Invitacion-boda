-- 004_seed_demo_data.sql
-- Demo seed for local testing.

with upsert_event as (
  insert into public.wedding_events (
    slug,
    couple_names,
    wedding_datetime,
    rsvp_deadline,
    timezone,
    status
  )
  values (
    'axel-axel-2027',
    'Axel & Axel',
    '2027-02-14 16:00:00-06',
    '2027-01-14 23:59:59-06',
    'America/Mexico_City',
    'published'
  )
  on conflict (slug)
  do update set
    couple_names = excluded.couple_names,
    wedding_datetime = excluded.wedding_datetime,
    rsvp_deadline = excluded.rsvp_deadline,
    timezone = excluded.timezone,
    status = excluded.status
  returning id
),
resolved_event as (
  select id from upsert_event
  union all
  select we.id from public.wedding_events we where we.slug = 'axel-axel-2027' limit 1
)
insert into public.event_settings (
  event_id,
  contact_name,
  contact_whatsapp,
  share_title,
  share_description,
  share_image_path,
  show_countdown,
  show_story,
  show_gallery,
  show_video,
  show_agenda,
  show_dress_code
)
select
  re.id,
  'Axel',
  '524411234567',
  'Axel & Axel',
  'Nos encantaria compartir este momento tan especial contigo.',
  '/share/default.jpg',
  true,
  true,
  true,
  true,
  true,
  true
from resolved_event re
on conflict (event_id)
do update set
  contact_name = excluded.contact_name,
  contact_whatsapp = excluded.contact_whatsapp,
  share_title = excluded.share_title,
  share_description = excluded.share_description,
  share_image_path = excluded.share_image_path,
  show_countdown = excluded.show_countdown,
  show_story = excluded.show_story,
  show_gallery = excluded.show_gallery,
  show_video = excluded.show_video,
  show_agenda = excluded.show_agenda,
  show_dress_code = excluded.show_dress_code;

insert into public.event_hero_content (
  event_id,
  hero_image_path,
  welcome_message,
  main_video_url
)
select
  we.id,
  '/hero/default.jpg',
  'Nos encantaria compartir este momento tan especial contigo.',
  null
from public.wedding_events we
where we.slug = 'axel-axel-2027'
on conflict (event_id)
do update set
  hero_image_path = excluded.hero_image_path,
  welcome_message = excluded.welcome_message,
  main_video_url = excluded.main_video_url;

insert into public.event_dress_code (
  event_id,
  title,
  description,
  reference_image_path,
  adults_only,
  adults_only_message
)
select
  we.id,
  'Formal romantico',
  'Tonos suaves, telas ligeras y una noche pensada para sentirse elegante sin perder frescura.',
  '/dress-code/default.jpg',
  true,
  'Evento exclusivo para adultos. Gracias por acompanarnos en una celebracion intima.'
from public.wedding_events we
where we.slug = 'axel-axel-2027'
on conflict (event_id)
do update set
  title = excluded.title,
  description = excluded.description,
  reference_image_path = excluded.reference_image_path,
  adults_only = excluded.adults_only,
  adults_only_message = excluded.adults_only_message;

insert into public.event_venues (
  event_id,
  venue_type,
  name,
  address,
  maps_url,
  start_time
)
select
  we.id,
  'ceremony',
  'Parroquia San Miguel',
  'Av. de los Olivos 120, Queretaro',
  'https://maps.google.com',
  '16:00:00'
from public.wedding_events we
where we.slug = 'axel-axel-2027'
on conflict (event_id, venue_type)
do update set
  name = excluded.name,
  address = excluded.address,
  maps_url = excluded.maps_url,
  start_time = excluded.start_time;

insert into public.event_venues (
  event_id,
  venue_type,
  name,
  address,
  maps_url,
  start_time
)
select
  we.id,
  'reception',
  'Jardin Casa Eucalipto',
  'Camino Real 84, Queretaro',
  'https://maps.google.com',
  '18:00:00'
from public.wedding_events we
where we.slug = 'axel-axel-2027'
on conflict (event_id, venue_type)
do update set
  name = excluded.name,
  address = excluded.address,
  maps_url = excluded.maps_url,
  start_time = excluded.start_time;

insert into public.event_schedule_items (event_id, order_index, event_time, title, description)
select we.id, 1, '16:00:00', 'Ceremonia', null
from public.wedding_events we
where we.slug = 'axel-axel-2027'
on conflict (event_id, order_index)
do update set event_time = excluded.event_time, title = excluded.title, description = excluded.description;

insert into public.event_schedule_items (event_id, order_index, event_time, title, description)
select we.id, 2, '18:00:00', 'Recepcion', null
from public.wedding_events we
where we.slug = 'axel-axel-2027'
on conflict (event_id, order_index)
do update set event_time = excluded.event_time, title = excluded.title, description = excluded.description;

insert into public.event_schedule_items (event_id, order_index, event_time, title, description)
select we.id, 3, '19:00:00', 'Cena', null
from public.wedding_events we
where we.slug = 'axel-axel-2027'
on conflict (event_id, order_index)
do update set event_time = excluded.event_time, title = excluded.title, description = excluded.description;

insert into public.event_story_items (event_id, order_index, title, description)
select we.id, 1, 'Nos conocimos', 'Una casualidad bonita se convirtio en el inicio de una historia.'
from public.wedding_events we
where we.slug = 'axel-axel-2027'
on conflict (event_id, order_index)
do update set title = excluded.title, description = excluded.description;

insert into public.event_story_items (event_id, order_index, title, description)
select we.id, 2, 'Nuestra promesa', 'Entre viajes, comidas largas y conversaciones eternas fuimos construyendo un hogar.'
from public.wedding_events we
where we.slug = 'axel-axel-2027'
on conflict (event_id, order_index)
do update set title = excluded.title, description = excluded.description;

insert into public.invitations (
  event_id,
  invite_code,
  visible_name,
  max_guests,
  status
)
select
  we.id,
  'DEMO2027',
  'Familia Hernandez',
  5,
  'sent'
from public.wedding_events we
where we.slug = 'axel-axel-2027'
on conflict (invite_code)
do update set
  visible_name = excluded.visible_name,
  max_guests = excluded.max_guests,
  status = excluded.status,
  deleted_at = null;
