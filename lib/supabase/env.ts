type PublicSupabaseEnv = {
  url: string;
  anonKey: string;
};

function readPublicSupabaseEnv(): PublicSupabaseEnv | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  return {
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
  };
}

export function getPublicSupabaseEnv(): PublicSupabaseEnv {
  const env = readPublicSupabaseEnv();

  if (!env) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.",
    );
  }

  return env;
}

export function getPublicSupabaseEnvOrNull(): PublicSupabaseEnv | null {
  return readPublicSupabaseEnv();
}

export function getServiceRoleKey() {
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseServiceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY environment variable.");
  }

  return supabaseServiceRoleKey;
}
