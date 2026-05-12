import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _admin: SupabaseClient | null = null;

/**
 * Lazy client so `next build` does not call createClient() when env vars are unset (e.g. Vercel before you add secrets).
 */
function readSupabaseUrl(): string | undefined {
  const raw =
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  return raw?.trim() || undefined;
}

function readServiceRoleKey(): string | undefined {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || undefined;
}

export function getSupabaseAdmin(): SupabaseClient {
  if (_admin) return _admin;
  const url = readSupabaseUrl();
  const key = readServiceRoleKey();
  if (!url || !key) {
    const missing: string[] = [];
    if (!url) missing.push("NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL)");
    if (!key) missing.push("SUPABASE_SERVICE_ROLE_KEY");
    throw new Error(
      `Missing Supabase env: ${missing.join(", ")}. On Vercel: set for Production (and Preview if needed), then redeploy.`
    );
  }
  _admin = createClient(url, key);
  return _admin;
}
