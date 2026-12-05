import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AlertCircle, FolderKanban, Lock, Plus, Sparkles } from 'lucide-react';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { FloatingRail } from '@/components/layout/FloatingRail';
import { DashboardSkeleton } from '@/components/layout/PageSkeletons';
import { SignOutButton } from '@/components/layout/SignOutButton';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { buttonVariants } from '@/components/ui/button';
import { LinkPendingIcon } from '@/components/ui/link-pending';
import { ALL_STEPS } from '@/lib/sdlc/phases';
import { computeProjectProgress, type StepStatusRecord } from '@/lib/sdlc/gating';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient, getServerUser } from '@/lib/supabase/server';
import { applyResolvedAssetUrl, batchResolveProjectAssetUrls } from '@/lib/supabase/storage';
import { MATTE_BANNER } from '@/lib/ui/tones';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/database';

async function DashboardContent() {
  const { isConfigured } = getSupabaseEnv();

  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className={cn('rounded-[16px] p-6 text-sm', MATTE_BANNER.warning)}>
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="size-4" />
              Supabase configuration required
            </div>
            <p className="mt-2 opacity-90">
              Copy <code className="font-mono">.env.local.example</code> to{' '}
              <code className="font-mono">.env.local</code>, add your Supabase URL and anon key,
              and run <code className="font-mono">supabase/schema.sql</code> in your Supabase SQL
              Editor.
            </p>
          </div>
        </div>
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

  let totalDoneSteps = 0;
  let totalAllSteps = 0;

  const avgCompletion =
    projects.length > 0
      ? Math.round(
          projects.reduce((sum, p) => {
            const summary = computeProjectProgress(stepsByProject[p.id] ?? [], p.mode);
            totalDoneSteps += summary.completedCount;
            totalAllSteps += summary.totalCount;
            return sum + summary.percentage;
          }, 0) / projects.length
        )
      : 0;

  const expectedStepsPerProject = ALL_STEPS.length;
  if (projects.length > 0 && totalAllSteps === 0) {
    totalAllSteps = projects.length * expectedStepsPerProject;
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className="mx-auto flex max-w-[1440px] items-start gap-[24px] p-4 sm:p-[24px]">
        <FloatingRail mode="projects" activeSection="projects" />

        <div className="flex min-w-0 flex-1 flex-col gap-[24px]">
          {/* Top Status & Account Bar */}
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                  DevTrack
                </span>
                <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-secondary)]">
                  SDLC v0.1
                </span>
              </div>

              <div className="hidden items-center gap-2 sm:flex">
                <span className="inline-flex h-[32px] items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-[12px] text-[12px]">
                  <span className="font-medium text-[var(--text-secondary)]">
                    {projects.length === 1 ? 'project' : 'projects'}
                  </span>
                  <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {projects.length}
                  </span>
                </span>
                <span className="inline-flex h-[32px] items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-[12px] text-[12px]">
                  <span className="font-medium text-[var(--text-secondary)]">
                    average completion
                  </span>
                  <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {avgCompletion}%
                  </span>
                </span>
              </div>
            </div>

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

          {/* Page Title Row */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-[32px] leading-[40px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">
              Projects
            </h1>

            <Link
              href="/projects/new"
              className={cn(
                buttonVariants({ variant: 'default', size: 'lg' }),
                'h-[40px] px-[16px]'
              )}
            >
              <LinkPendingIcon spinnerClassName="size-4">
                <Plus className="size-4" />
              </LinkPendingIcon>
              New Project
            </Link>
          </div>

          {/* 2-Column Bento Metric Strip */}
          <section className="grid gap-[16px] sm:grid-cols-2">
            <div className="flex flex-col gap-[4px] rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[16px]">
              <p className="text-[12px] leading-[16px] font-medium text-[var(--text-secondary)]">
                Projects
              </p>
              <p className="text-[28px] leading-[36px] font-bold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
                {projects.length}
              </p>
              <p className="text-[12px] leading-[16px] text-[var(--text-secondary)]">
                {projects.length === 1 ? 'project' : 'projects'}
              </p>
            </div>

            <div className="flex flex-col gap-[4px] rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[16px]">
              <p className="text-[12px] leading-[16px] font-medium text-[var(--text-secondary)]">
                Average completion
              </p>
              <p className="text-[28px] leading-[36px] font-bold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
                {avgCompletion}%
              </p>
              <p className="font-mono text-[12px] leading-[16px] text-[var(--text-secondary)] tabular-nums">
                {totalDoneSteps}/{totalAllSteps} steps
              </p>
            </div>
          </section>

          {projectsError && (
            <div className={cn('flex items-start gap-2.5 rounded-[16px] p-4 text-sm', MATTE_BANNER.error)}>
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <div>
                <p className="font-semibold">Could not load projects</p>
                <p className="mt-0.5 text-xs opacity-90">
                  {projectsError.message}. Verify that{' '}
                  <code className="font-mono">supabase/schema.sql</code> has been executed on your
                  Supabase database.
                </p>
              </div>
            </div>
          )}

          {/* Project Register Bento Card */}
          <section className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[20px] sm:p-[24px]">
            <div className="flex items-center justify-between gap-4 pb-4">
              <h2 className="text-[20px] leading-[28px] font-semibold text-[var(--text-primary)]">
                Projects
              </h2>
              <Link
                href="/projects/new"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'lg' }),
                  'h-[40px] px-[16px]'
                )}
              >
                New Project
              </Link>
            </div>

            {!projectsError && projects.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-[var(--border-default)] bg-[var(--bg-subtle)]/40 p-8 sm:p-12">
                <div className="mx-auto max-w-xl text-center">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)]">
                    <FolderKanban className="size-5 text-[var(--text-primary)]" />
                  </div>
                  <h3 className="mt-4 text-[18px] font-semibold tracking-tight text-[var(--text-primary)]">
                    No projects yet
                  </h3>
                  <p className="mt-1.5 text-[13px] text-[var(--text-secondary)]">
                    Create a project to start Phase 0.
                  </p>

                  <div className="mt-6 grid gap-3 text-left sm:grid-cols-2">
                    <div className="rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
                      <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--text-primary)]">
                        <Sparkles className="size-3.5" />
                        Solo / Indie
                      </div>
                      <p className="mt-1 text-[12px] text-[var(--text-secondary)]">
                        Flexible flow. Skip steps anytime.
                      </p>
                    </div>
                    <div className="rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
                      <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--text-primary)]">
                        <Lock className="size-3.5" />
                        Full SE Standard
                      </div>
                      <p className="mt-1 text-[12px] text-[var(--text-secondary)]">
                        Sequential phase locks with required deliverables.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Link
                      href="/projects/new"
                      className={cn(
                        buttonVariants({ variant: 'default', size: 'lg' }),
                        'h-[40px] px-[18px]'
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
              <div>
                <div className="hidden grid-cols-[minmax(240px,2fr)_170px_220px_88px_40px] items-center gap-4 rounded-[8px] bg-[var(--bg-subtle)] px-[12px] py-[8px] text-[12px] font-medium text-[var(--text-secondary)] md:grid">
                  <span>Project</span>
                  <span>Phase</span>
                  <span>Progress</span>
                  <span>Updated</span>
                  <span className="sr-only">Open</span>
                </div>

                <div>
                  {projects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      steps={stepsByProject[project.id] ?? []}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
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
