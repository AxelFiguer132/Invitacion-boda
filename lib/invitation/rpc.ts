import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getPublicSupabaseEnvOrNull } from "@/lib/supabase/env";

export type PublicInvitationPayload = {
  event?: {
    id?: string;
    slug?: string;
    couple_names?: string;
    wedding_datetime?: string;
    rsvp_deadline?: string;
    timezone?: string;
    status?: string;
  };
  invitation?: {
    id?: string;
    invite_code?: string;
    visible_name?: string;
    max_guests?: number;
    status?: string;
    opened_at?: string | null;
    confirmed_at?: string | null;
  };
  settings?: {
    show_countdown?: boolean;
    show_story?: boolean;
    show_gallery?: boolean;
    show_video?: boolean;
    show_agenda?: boolean;
    show_dress_code?: boolean;
    show_music?: boolean;
    music_url?: string | null;
    theme?: string | null;
    share_title?: string | null;
    share_description?: string | null;
    share_image_path?: string | null;
    contact_name?: string;
    contact_whatsapp?: string;
  };
  hero?: {
    hero_image_path?: string;
    welcome_message?: string;
    main_video_url?: string | null;
  };
  dress_code?: {
    title?: string;
    description?: string;
    adults_only_message?: string;
  };
  venues?: Array<{
    venue_type?: string;
    name?: string;
    address?: string;
    maps_url?: string;
    start_time?: string;
    cover_image_path?: string | null;
  }>;
  schedule?: Array<{
    order_index?: number;
    event_time?: string;
    title?: string;
    description?: string | null;
  }>;
  story?: Array<{
    order_index?: number;
    title?: string;
    description?: string;
    image_path?: string | null;
    event_date?: string | null;
  }>;
  gallery?: Array<{
    order_index?: number;
    image_path?: string;
    caption?: string | null;
  }>;
  rsvp_guests?: Array<{
    full_name?: string;
    is_confirmed?: boolean;
  }>;
};

type UpsertRsvpInput = {
  inviteCode: string;
  guestNames: string[];
  ipAddress?: string | null;
  userAgent?: string | null;
  preview?: boolean;
};

function createPublicServerClient() {
  const env = getPublicSupabaseEnvOrNull();

  if (!env) {
    return null;
  }

  return createClient(env.url, env.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function getPublicInvitationByCode(
  inviteCode: string,
  preview = false,
): Promise<{ data: PublicInvitationPayload | null; error: string | null }> {
  const supabase = createPublicServerClient();

  if (!supabase) {
    return { data: null, error: "SUPABASE_ENV_MISSING" };
  }

  const { data, error } = await supabase.rpc("get_public_invitation", {
    p_invite_code: inviteCode,
    p_preview: preview,
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: (data as PublicInvitationPayload) ?? null, error: null };
}

export async function markInvitationOpened(params: {
  inviteCode: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  preview?: boolean;
}): Promise<void> {
  const supabase = createPublicServerClient();

  if (!supabase) {
    return;
  }

  await supabase.rpc("mark_invitation_opened", {
    p_invite_code: params.inviteCode,
    p_ip: params.ipAddress ?? null,
    p_user_agent: params.userAgent ?? null,
    p_preview: params.preview ?? false,
  });
}

export async function upsertInvitationRsvp(input: UpsertRsvpInput): Promise<{
  ok: boolean;
  status?: string;
  guestCount?: number;
  error?: string;
}> {
  const supabase = createPublicServerClient();

  if (!supabase) {
    return {
      ok: false,
      error: "SUPABASE_ENV_MISSING",
    };
  }

  const { data, error } = await supabase.rpc("upsert_invitation_rsvp", {
    p_invite_code: input.inviteCode,
    p_guest_names: input.guestNames,
    p_ip: input.ipAddress ?? null,
    p_user_agent: input.userAgent ?? null,
    p_preview: input.preview ?? false,
  });

  if (error) {
    return {
      ok: false,
      error: error.message,
    };
  }

  const payload = (data ?? {}) as {
    status?: string;
    guest_count?: number;
    ok?: boolean;
  };

  return {
    ok: payload.ok ?? true,
    status: payload.status,
    guestCount: payload.guest_count,
  };
}
