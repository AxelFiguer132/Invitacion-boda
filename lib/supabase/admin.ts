import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getPublicSupabaseEnv, getServiceRoleKey } from "./env";

export function createSupabaseAdminClient() {
  const env = getPublicSupabaseEnv();

  return createClient(env.url, getServiceRoleKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
