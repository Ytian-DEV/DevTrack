import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/auth/AuthForm';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const { isConfigured } = getSupabaseEnv();

  if (isConfigured) {
    const supabase = await createClient();
    const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
    if (data.user) {
      redirect('/dashboard');
    }
  }

  const initialError =
    params.error === 'auth_callback_failed'
      ? 'Could not complete OAuth sign-in. Please try again.'
      : undefined;

  return (
    <AuthForm
      mode="login"
      nextPath={params.next}
      initialError={initialError}
      supabaseConfigured={isConfigured}
    />
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] text-sm text-[#6B6B68]">
          Loading sign-in...
        </div>
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
