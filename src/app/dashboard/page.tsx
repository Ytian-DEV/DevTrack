import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AlertCircle, FolderKanban, Lock, Plus, Sparkles } from 'lucide-react';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { AppHeader } from '@/components/layout/AppHeader';
import { DashboardSkeleton } from '@/components/layout/PageSkeletons';
import { buttonVariants } from '@/components/ui/button';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient, getServerUser } from '@/lib/supabase/server';
import { applyResolvedAssetUrl, batchResolveProjectAssetUrls } from '@/lib/supabase/storage';
import { computeProjectProgress, type StepStatusRecord } from '@/lib/sdlc/gating';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/database';

async function DashboardContent() {
  const { isConfigured } = getSupabaseEnv();

  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-[#F6F6F3]">
        <AppHeader showNewProjectButton={false} />
        <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="rounded-xl bg-[#A86A24] p-6 text-sm text-white">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="size-4" />
              Supabase configuration required
            </div>
            <p className="mt-2 text-white/85">
              Copy <code className="font-mono">.env.local.example</code> to{' '}
              <code className="font-mono">.env.local</code>, add your Supabase URL and anon key,
              and run <code className="font-mono">supabase/schema.sql</code> in your Supabase SQL
              Editor.
            </p>
          </div>
        </main>
      </div>
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    redirect('/login');
  }

  const user = await getServerUser(supabase);

  if (!user) {
    redirect('/login?next=/dashboard');
  }

  const { data: projectsData, error: projectsError } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  const rawProjects = (projectsData ?? []) as Project[];
  const projectIds = rawProjects.map((p) => p.id);
  const stepsByProject: Record<string, StepStatusRecord[]> = {};

  const [signedLogosMap, stepsResult] = await Promise.all([
    batchResolveProjectAssetUrls(
      supabase,
      rawProjects.map((p) => p.logo_url)
    ),
    projectIds.length > 0
      ? supabase
          .from('project_steps')
          .select('project_id, step_key, status')
          .in('project_id', projectIds)
      : Promise.resolve({ data: null }),
  ]);

  const projects = rawProjects.map((project) => ({
    ...project,
    logo_url: applyResolvedAssetUrl(project.logo_url, signedLogosMap),
  }));

  for (const row of (stepsResult.data ?? []) as (StepStatusRecord & { project_id: string })[]) {
    if (!stepsByProject[row.project_id]) {
      stepsByProject[row.project_id] = [];
    }
    stepsByProject[row.project_id].push(row);
  }

  const avgCompletion =
    projects.length > 0
      ? Math.round(
          projects.reduce(
            (sum, p) =>
              sum + computeProjectProgress(stepsByProject[p.id] ?? [], p.mode).percentage,
            0
          ) / projects.length
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#F6F6F3]">
      <AppHeader userEmail={user.email} />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 border-b border-[#E4E4DF] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-[#1F1F1F]">
              Projects
            </h1>
            {projects.length > 0 && (
              <span className="rounded-full border border-[#E4E4DF] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-medium text-[#52524E] tabular-nums shadow-2xs">
                {projects.length} total · {avgCompletion}% avg
              </span>
            )}
          </div>

          <Link
            href="/projects/new"
            className={cn(
              buttonVariants({ variant: 'default', size: 'default' }),
              'h-9 bg-[#3574C8] px-4 text-white shadow-xs hover:bg-[#2B62AE] active:bg-[#245396]'
            )}
          >
            <LinkPendingIcon spinnerClassName="size-4">
              <Plus className="size-4" />
            </LinkPendingIcon>
            New Project
          </Link>
        </div>

        {projectsError && (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-[#C84A4A] p-4 text-sm text-white">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">Could not load projects</p>
              <p className="mt-0.5 text-xs text-white/85">
                {projectsError.message}. Verify that <code className="font-mono">supabase/schema.sql</code>{' '}
                has been executed on your Supabase database.
              </p>
            </div>
          </div>
        )}

        {!projectsError && projects.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-[#DFDFDA] bg-[#FFFFFF] p-8 shadow-xs sm:p-12">
            <div className="mx-auto max-w-xl text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-[#E4E4DF] bg-[#F3F3EF]">
                <FolderKanban className="size-5 text-[#1F1F1F]" />
              </div>
              <h2 className="mt-4 text-lg font-semibold tracking-tight text-[#1F1F1F]">
                No projects yet
              </h2>
              <p className="mt-1.5 text-sm text-[#6B6B68]">
                Create a project to start Phase 0.
              </p>

              <div className="mt-6 grid gap-3 text-left sm:grid-cols-2">
                <div className="rounded-lg border border-[#E4E4DF] bg-[#F6F6F3] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1F1F]">
                    <Sparkles className="size-3.5" />
                    Solo / Indie
                  </div>
                  <p className="mt-1 text-xs text-[#6B6B68]">
                    Flexible flow. Skip steps anytime.
                  </p>
                </div>
                <div className="rounded-lg border border-[#E4E4DF] bg-[#F6F6F3] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5562CE]">
                    <Lock className="size-3.5" />
                    Full SE Standard
                  </div>
                  <p className="mt-1 text-xs text-[#6B6B68]">
                    Sequential phase locks with required deliverables.
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <Link
                  href="/projects/new"
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'default' }),
                    'h-9 bg-[#3574C8] px-5 text-white shadow-xs hover:bg-[#2B62AE] active:bg-[#245396]'
                  )}
                >
                  <LinkPendingIcon spinnerClassName="size-4">
                    <Plus className="size-4" />
                  </LinkPendingIcon>
                  New Project
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                steps={stepsByProject[project.id] ?? []}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
