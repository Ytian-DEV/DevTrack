import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { AppHeader } from '@/components/layout/AppHeader';
import { NewProjectSkeleton } from '@/components/layout/PageSkeletons';
import { NewProjectWizard } from '@/components/projects/NewProjectWizard';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';

async function NewProjectContent() {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    redirect('/dashboard');
  }

  const supabase = await createClient();
  if (!supabase) {
    redirect('/login');
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/projects/new');
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      <AppHeader userEmail={user.email} showNewProjectButton={false} />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <NewProjectWizard userId={user.id} />
      </main>
    </div>
  );
}

export default function NewProjectPage() {
  return (
    <Suspense fallback={<NewProjectSkeleton />}>
      <NewProjectContent />
    </Suspense>
  );
}
