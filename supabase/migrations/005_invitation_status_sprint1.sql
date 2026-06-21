-- 005_invitation_status_sprint1.sql
-- Upgrades invitation lifecycle states to Sprint 1 model.

do $$
begin
  if exists (select 1 from pg_type where typname = 'invitation_status_enum') then
    alter type public.invitation_status_enum rename to invitation_status_enum_old;
  end if;

  if not exists (select 1 from pg_type where typname = 'invitation_status_enum') then
    create type public.invitation_status_enum as enum (
      'draft',
      'sent',
      'opened',
      'confirmed',
      'expired',
      'disabled'
    );
  end if;
end $$;

alter table public.invitations
  alter column status drop default;

alter table public.invitations
  alter column status type public.invitation_status_enum
  using (
    case
      when status::text = 'pending' then 'sent'::public.invitation_status_enum
      when status::text = 'confirmed' then 'confirmed'::public.invitation_status_enum
      when status::text = 'expired' then 'expired'::public.invitation_status_enum
      else 'draft'::public.invitation_status_enum
    end
  );

alter table public.invitations
  alter column status set default 'draft'::public.invitation_status_enum;

drop type if exists public.invitation_status_enum_old;
