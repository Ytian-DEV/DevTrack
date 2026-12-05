export interface SupabaseEnv {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}

export function getSupabaseEnv(): SupabaseEnv {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

  const isPlaceholder =
    url.includes('your-project-ref') ||
    anonKey.includes('your-supabase-anon-key') ||
    url.length === 0 ||
    anonKey.length === 0;

  return {
    url,
    anonKey,
    isConfigured: !isPlaceholder && /^https?:\/\//i.test(url),
  };
}
