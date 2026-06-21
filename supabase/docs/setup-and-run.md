# Supabase Setup And Run

## 1) Create the Supabase project

1. Go to Supabase and create a new project.
2. Copy these values:
   - Project URL
   - Anon key
   - Service role key

## 2) Configure environment variables

1. Copy .env.example to .env.local
2. Fill all values:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - SUPABASE_SERVICE_ROLE_KEY
   - DATABASE_URL (Supabase pooler URI)
   - DIRECT_URL (Supabase direct DB URI)

Where to find DATABASE_URL and DIRECT_URL in Supabase:

1. Go to Project Settings -> Database -> Connection string.
2. Use Transaction pooler URI as DATABASE_URL (port 6543, pgbouncer=true).
3. Use Direct connection URI as DIRECT_URL (port 5432).

## 2.1) Prisma-first automated table sync

If you want automatic table creation from code:

1. npm run prisma:generate
2. npm run db:push

This applies prisma/schema.prisma directly to your Supabase database.

## 3) Apply database migrations

Run migrations in this order inside SQL Editor:

1. supabase/migrations/001_initial_schema.sql
2. supabase/migrations/002_rls_policies.sql
3. supabase/migrations/003_rpc_functions.sql
4. supabase/migrations/004_seed_demo_data.sql (optional for quick local testing)

Note:

1. Use Prisma db:push for table structure automation.
2. Keep SQL migrations for advanced Postgres features like RLS policies and RPC functions.

## 4) Bootstrap one admin user

After creating the first user in Supabase Auth, insert it in admin_users:

insert into public.admin_users (id, email, full_name, is_active)
values ('YOUR_AUTH_USER_ID_UUID', 'you@email.com', 'Your Name', true);

## 5) Seed one event

Create one wedding event and minimum content rows:

1. wedding_events (status draft or published)
2. event_settings
3. event_hero_content
4. event_dress_code
5. event_venues (ceremony and reception)

## 6) Preview and public flow notes

1. Public invitation data should be loaded with:
   - public.get_public_invitation(invite_code, false)
2. RSVP updates should use:
   - public.upsert_invitation_rsvp(invite_code, guest_names, ip, user_agent, false)
3. Open tracking should use:
   - public.mark_invitation_opened(invite_code, ip, user_agent, false)
4. Admin preview should call the same RPCs with p_preview = true.

## 7) Dashboard metrics and readiness checks

Use RPCs:

1. public.get_dashboard_metrics(event_id)
2. public.validate_publish_readiness(event_id)
3. public.export_event_backup(event_id)

## 8) Local app commands

1. npm run dev
2. npm run lint
3. npm run build

## 9) Test with a real invitation code

Open:

http://localhost:3000/?code=DEMO2027

You should see:

1. Banner saying data is loaded from Supabase.
2. RSVP form preconfigured with max guests.
3. RSVP submit writing to database through RPC.
