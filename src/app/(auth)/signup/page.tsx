import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/auth/AuthForm';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';

interface SignupPageProps {
  searchParams: Promise<{ next?: string }>;
}

async function SignupContent({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const { isConfigured } = getSupabaseEnv();

  if (isConfigured) {
    const supabase = await createClient();
    const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
    if (data.user) {
      redirect('/dashboard');
    }
  }

  return <AuthForm mode="signup" nextPath={params.next} supabaseConfigured={isConfigured} />;
}

export default function SignupPage({ searchParams }: SignupPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] text-sm text-[#6B6B68]">
          Loading workspace setup...
        </div>
      }
    >
      <SignupContent searchParams={searchParams} />
    </Suspense>
  );
}
