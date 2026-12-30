import { createClient } from "@supabase/supabase-js";

function isValidHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) {
    return false;
  }

  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function createSafeSupabaseClient(rawUrl, rawAnonKey) {
  const supabaseUrl = typeof rawUrl === "string" ? rawUrl.trim() : "";
  const supabaseAnonKey =
    typeof rawAnonKey === "string" ? rawAnonKey.trim() : "";

  if (!supabaseUrl && !supabaseAnonKey) {
    return {
      client: null,
      isConfigured: false,
      error:
        "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env.local file to enable authentication and cloud persistence.",
    };
  }

  if (!supabaseUrl) {
    return {
      client: null,
      isConfigured: false,
      error:
        "Missing VITE_SUPABASE_URL. Add your Supabase project URL to .env.local.",
    };
  }

  if (!isValidHttpUrl(supabaseUrl)) {
    return {
      client: null,
      isConfigured: false,
      error:
        "Invalid VITE_SUPABASE_URL. Expected a valid http(s) URL (for example, https://your-project-ref.supabase.co).",
    };
  }

  if (!supabaseAnonKey) {
    return {
      client: null,
      isConfigured: false,
      error:
        "Missing VITE_SUPABASE_ANON_KEY. Add your Supabase publishable/anon key to .env.local.",
    };
  }

  try {
    const client = createClient(supabaseUrl, supabaseAnonKey);
    return {
      client,
      isConfigured: true,
      error: null,
    };
  } catch (err) {
    return {
      client: null,
      isConfigured: false,
      error:
        err instanceof Error
          ? `Failed to initialize Supabase client: ${err.message}`
          : "Failed to initialize Supabase client.",
    };
  }
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const {
  client: supabase,
  isConfigured: isSupabaseConfigured,
  error: supabaseConfigError,
} = createSafeSupabaseClient(supabaseUrl, supabaseAnonKey);

if (!isSupabaseConfigured && import.meta.env.DEV) {
  console.warn(`[GradeCraft] ${supabaseConfigError}`);
}

export { supabase, isSupabaseConfigured, supabaseConfigError };
