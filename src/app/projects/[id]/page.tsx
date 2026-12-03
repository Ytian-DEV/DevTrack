import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import { WorkspaceShell } from '@/components/workspace/WorkspaceShell';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import type {
  ChangeLogRow,
  Project,
  ProjectStep,
  RequirementRow,
  WbsTaskRow,
} from '@/types/database';

interface ProjectWorkspacePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ step?: string }>;
}

async function ProjectWorkspaceContent({
  params,
  searchParams,
}: ProjectWorkspacePageProps) {
  const { id } = await params;
  const query = await searchParams;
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
    redirect(`/login?next=${encodeURIComponent(`/projects/${id}`)}`);
  }

  const { data: projectData, error: projectError } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single();

  if (projectError || !projectData) {
    notFound();
  }

  const [stepsRes, reqsRes, logsRes, wbsRes] = await Promise.all([
    supabase
      .from('project_steps')
      .select('*')
      .eq('project_id', id)
      .order('phase_number', { ascending: true }),
    supabase
      .from('requirements')
      .select('*')
      .eq('project_id', id)
      .order('created_at', { ascending: true }),
    supabase
      .from('change_logs')
      .select('*')
      .eq('project_id', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('wbs_tasks')
      .select('*')
      .eq('project_id', id)
      .order('created_at', { ascending: true }),
  ]);

  return (
    <WorkspaceShell
      initialProject={projectData as Project}
      initialSteps={(stepsRes.data ?? []) as ProjectStep[]}
      initialRequirements={(reqsRes.data ?? []) as RequirementRow[]}
      initialChangeLogs={(logsRes.data ?? []) as ChangeLogRow[]}
      initialWbsTasks={(wbsRes.data ?? []) as WbsTaskRow[]}
      userId={user.id}
      userEmail={user.email ?? ''}
      initialStepKey={query.step}
    />
  );
}

export default function ProjectWorkspacePage({
  params,
  searchParams,
}: ProjectWorkspacePageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FFFFFF] text-sm text-[#6B6B68]">
          Loading guided workspace...
        </div>
      }
    >
      <ProjectWorkspaceContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
