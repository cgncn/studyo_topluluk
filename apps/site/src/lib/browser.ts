import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/** Browser client for React islands: publishable key only, RLS limits what it can do. */
let client: SupabaseClient | null = null;

export function browserClient(): SupabaseClient {
  if (client) return client;
  const url = import.meta.env.PUBLIC_SUPABASE_URL;
  const key = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Site yapılandırması eksik: Supabase adresi tanımlı değil.');
  client = createClient(url, key, { auth: { persistSession: true, detectSessionInUrl: true } });
  return client;
}
