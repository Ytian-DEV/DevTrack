import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/auth/AuthForm';
import { AuthSkeleton } from '@/components/layout/PageSkeletons';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient, getServerUser } from '@/lib/supabase/server';

interface SignupPageProps {
  searchParams: Promise<{ next?: string }>;
}

async function SignupContent({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const { isConfigured } = getSupabaseEnv();

  if (isConfigured) {
    const supabase = await createClient();
    const user = supabase ? await getServerUser(supabase) : null;
    if (user) {
      redirect('/dashboard');
    }
  }

  return <AuthForm mode="signup" nextPath={params.next} supabaseConfigured={isConfigured} />;
}

export default function SignupPage({ searchParams }: SignupPageProps) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <SignupContent searchParams={searchParams} />
    </Suspense>
  );
}
