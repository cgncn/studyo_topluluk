// The platform injects the new API keys as SUPABASE_SECRET_KEYS, a JSON object such as
// {"default":"sb_secret_..."}. Functions use that key for database access; the legacy
// service_role JWT (SUPABASE_SERVICE_ROLE_KEY) is deliberately not read anywhere.
export function secretKey(): string | undefined {
  const raw = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (!raw) return undefined;
  try {
    const keys = JSON.parse(raw) as Record<string, string>;
    return keys.default ?? Object.values(keys)[0];
  } catch {
    return undefined;
  }
}
