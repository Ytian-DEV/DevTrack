import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { FloatingRail } from '@/components/layout/FloatingRail';
import { NewProjectSkeleton } from '@/components/layout/PageSkeletons';
import { SignOutButton } from '@/components/layout/SignOutButton';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { NewProjectWizard } from '@/components/projects/NewProjectWizard';
import { buttonVariants } from '@/components/ui/button';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient, getServerUser } from '@/lib/supabase/server';
import { cn } from '@/lib/utils';

async function NewProjectContent() {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    redirect('/dashboard');
  }

  const supabase = await createClient();
  if (!supabase) {
    redirect('/login');
  }

  const user = await getServerUser(supabase);

  if (!user) {
    redirect('/login?next=/projects/new');
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className="mx-auto flex max-w-[1440px] items-start gap-[24px] p-4 sm:p-[24px]">
        <FloatingRail mode="projects" activeSection="projects" />

        <div className="flex min-w-0 flex-1 flex-col gap-[24px]">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: 'secondary', size: 'lg' }),
                'h-[40px] px-[16px]'
              )}
            >
              <LinkPendingIcon spinnerClassName="size-3.5">
                <ArrowLeft className="size-3.5" />
              </LinkPendingIcon>
              Projects
            </Link>

            <div className="flex items-center gap-2.5">
              {user.email && (
                <span className="hidden max-w-[220px] truncate text-[12px] text-[var(--text-secondary)] md:inline-block">
                  {user.email}
                </span>
              )}
              <ThemeToggle variant="button" className="md:hidden" />
              <SignOutButton />
            </div>
          </header>

          <main className="mx-auto w-full max-w-[960px]">
            <NewProjectWizard userId={user.id} />
          </main>
        </div>
      </div>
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
