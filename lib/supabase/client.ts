import { createClient } from "@supabase/supabase-js";

import { getPublicSupabaseEnv } from "./env";

export function createSupabaseBrowserClient() {
  const env = getPublicSupabaseEnv();

  return createClient(env.url, env.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}
