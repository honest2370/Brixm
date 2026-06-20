// Shared Supabase admin client for Vercel serverless functions.
// Uses the SERVICE ROLE key (server-only) so these functions can write
// orders/wallets/subscriptions regardless of RLS policies — this key must
// NEVER be exposed to the frontend. Set it in Vercel → Project → Settings →
// Environment Variables as SUPABASE_SERVICE_ROLE_KEY.
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL || "https://fycresqsgjqpfgvarxxq.supabase.co";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

if (!SERVICE_ROLE_KEY) {
  // Don't throw at import time — createClient() itself throws synchronously
  // if given an empty key ("supabaseKey is required"), which would crash
  // the whole serverless function before any of our own code (including
  // requireServiceRole()'s clean error response) gets a chance to run.
  // That crash is what produces Vercel's generic, non-JSON "A server error
  // has occurred" page — which the frontend then fails to parse, showing
  // confusing errors like "Unexpected token 'A'... is not valid JSON".
  // A harmless placeholder keeps createClient() happy at import time;
  // requireServiceRole() (called first thing in every handler) is what
  // actually catches the missing key and returns a proper JSON 500.
  console.warn("[api] SUPABASE_SERVICE_ROLE_KEY is not set — payment functions will fail.");
}

export const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY || "missing-service-role-key", {
  auth: { persistSession: false, autoRefreshToken: false },
});

export function requireServiceRole(): string | null {
  if (!SERVICE_ROLE_KEY) {
    return "Server is missing SUPABASE_SERVICE_ROLE_KEY. Add it in Vercel → Settings → Environment Variables, then redeploy.";
  }
  return null;
}
