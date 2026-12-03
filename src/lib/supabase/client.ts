import { createBrowserClient } from '@supabase/ssr';
import { getSupabaseEnv } from '@/lib/supabase/env';

export function createClient() {
  const { url, anonKey, isConfigured } = getSupabaseEnv();

  if (!isConfigured) {
    throw new Error(
      'Supabase environment variables are not configured. Copy .env.local.example to .env.local and add your project URL and anon key.'
    );
  }

  return createBrowserClient(url, anonKey);
}
