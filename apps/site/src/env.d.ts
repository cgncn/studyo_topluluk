interface ImportMetaEnv {
  readonly PUBLIC_SUPABASE_URL?: string;
  readonly PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_PANEL_URL?: string;
  readonly PUBLIC_ANGEL_SITE_URL?: string;
  readonly PUBLIC_CF_ANALYTICS_TOKEN?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
