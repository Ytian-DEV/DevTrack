import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AlertCircle, FolderKanban, Lock, Plus, Sparkles } from 'lucide-react';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { AppHeader } from '@/components/layout/AppHeader';
import { buttonVariants } from '@/components/ui/button';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { resolveProjectAssetUrl } from '@/lib/supabase/storage';
import { cn } from '@/lib/utils';
import type { Project, ProjectStep } from '@/types/database';

async function DashboardContent() {
  const { isConfigured } = getSupabaseEnv();

  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-[#FFFFFF]">
        <AppHeader showNewProjectButton={false} />
        <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="size-4" />
              Supabase configuration required
            </div>
            <p className="mt-2 text-amber-800">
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

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/dashboard');
  }

  const { data: projectsData, error: projectsError } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  const rawProjects = (projectsData ?? []) as Project[];
  const projects = await Promise.all(
    rawProjects.map(async (project) => ({
      ...project,
      logo_url: await resolveProjectAssetUrl(supabase, project.logo_url),
    }))
  );

  const projectIds = projects.map((p) => p.id);
  const stepsByProject: Record<string, ProjectStep[]> = {};

  if (projectIds.length > 0) {
    const { data: stepsData } = await supabase
      .from('project_steps')
      .select('id, project_id, phase_number, step_key, status, data_payload, artifact_url, updated_at')
      .in('project_id', projectIds);

    for (const row of (stepsData ?? []) as ProjectStep[]) {
      if (!stepsByProject[row.project_id]) {
        stepsByProject[row.project_id] = [];
      }
      stepsByProject[row.project_id].push(row);
    }
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      <AppHeader userEmail={user.email} />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 border-b border-[#E5E5E3] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#6B6B68]">
              Clean Workspace
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#1F1F1F]">
              Your SDLC Projects
            </h1>
            <p className="mt-1 text-sm text-[#6B6B68]">
              Track every software initiative from Phase 0 Ideation through Phase 8 Maintenance.
            </p>
          </div>

          <Link
            href="/projects/new"
            className={cn(
              buttonVariants({ variant: 'default', size: 'default' }),
              'h-9 bg-[#1F1F1F] px-4 text-white hover:bg-[#333333]'
            )}
          >
            <Plus className="size-4" />
            New Project
          </Link>
        </div>

        {projectsError && (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">Could not load projects</p>
              <p className="mt-0.5 text-xs text-red-700">
                {projectsError.message}. Verify that <code className="font-mono">supabase/schema.sql</code>{' '}
                has been executed on your Supabase database.
              </p>
            </div>
          </div>
        )}

        {!projectsError && projects.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-[#E5E5E3] bg-[#F7F7F5]/60 p-8 sm:p-12">
            <div className="mx-auto max-w-xl text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-[#E5E5E3] bg-[#FFFFFF]">
                <FolderKanban className="size-5 text-[#1F1F1F]" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-[#1F1F1F]">
                Create your first guided project
              </h2>
              <p className="mt-1.5 text-sm text-[#6B6B68]">
                Start in Phase 0 by defining your identity, lifecycle model, and stack. DevTrack
                automatically seeds all 9 SDLC phases and tracks your deliverables.
              </p>

              <div className="mt-6 grid gap-3 text-left sm:grid-cols-2">
                <div className="rounded-lg border border-[#E5E5E3] bg-[#FFFFFF] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1F1F]">
                    <Sparkles className="size-3.5" />
                    Solo / Indie Mode
                  </div>
                  <p className="mt-1 text-xs text-[#6B6B68]">
                    Soft gating with freedom to jump ahead or mark steps Skipped / N/A.
                  </p>
                </div>
                <div className="rounded-lg border border-[#E5E5E3] bg-[#FFFFFF] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                    <Lock className="size-3.5" />
                    Full SE Standard Mode
                  </div>
                  <p className="mt-1 text-xs text-[#6B6B68]">
                    Strict IEEE / PMBOK phase locks requiring completed inputs or artifacts.
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <Link
                  href="/projects/new"
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'default' }),
                    'h-9 bg-[#1F1F1F] px-5 text-white hover:bg-[#333333]'
                  )}
                >
                  <Plus className="size-4" />
                  Launch Phase 0 Wizard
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
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFFFFF]">
          <AppHeader showNewProjectButton={false} />
          <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-[#6B6B68] sm:px-6">
            Loading your SDLC projects...
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
