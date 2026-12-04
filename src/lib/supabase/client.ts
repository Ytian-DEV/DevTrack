import { createBrowserClient } from '@supabase/ssr';
import { getSupabaseEnv } from '@/lib/supabase/env';

let cachedClient: ReturnType<typeof createBrowserClient> | null = null;

export function createClient() {
  if (cachedClient) {
    return cachedClient;
  }

  const { url, anonKey, isConfigured } = getSupabaseEnv();

  if (!isConfigured) {
    throw new Error(
      'Supabase environment variables are not configured. Copy .env.local.example to .env.local and add your project URL and anon key.'
    );
  }

  cachedClient = createBrowserClient(url, anonKey);
  return cachedClient;
}
