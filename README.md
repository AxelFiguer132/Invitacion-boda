# Invitacion Boda

Proyecto de invitacion digital de boda, mobile first, construido con Next.js 16, TypeScript, Tailwind CSS y Supabase.

## Estado actual

1. Base visual del modulo publico lista en una pagina vertical narrativa.
2. Base inicial del modulo admin lista en la ruta /admin.
3. Base de datos Supabase definida con migraciones, RLS y funciones RPC.

## Stack

1. Next.js App Router
2. TypeScript
3. Tailwind CSS v4
4. Supabase

## Comandos

1. npm run dev
2. npm run lint
3. npm run build
4. npm run prisma:generate
5. npm run db:push
6. npm run db:migrate

## Configuracion de Supabase

1. Copia .env.example como .env.local y completa variables.
2. Para Prisma agrega DATABASE_URL y DIRECT_URL (pooler y conexion directa).
3. Ejecuta npm run db:push para crear/actualizar tablas automaticamente.
4. Crea al menos un admin en public.admin_users.

## Prisma con Supabase

1. Schema Prisma: prisma/schema.prisma
2. Cliente Prisma reusable: lib/prisma.ts
3. Flujo rapido:
   - npm run prisma:generate
   - npm run db:push

Nota: la estrategia SQL en supabase/migrations se mantiene para RLS y RPC; Prisma se usa para sincronizar estructura de tablas.

Guia completa en:

supabase/docs/setup-and-run.md

## Migraciones incluidas

1. supabase/migrations/001_initial_schema.sql
2. supabase/migrations/002_rls_policies.sql
3. supabase/migrations/003_rpc_functions.sql
