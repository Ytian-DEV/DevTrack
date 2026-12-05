import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import { WorkspaceSkeleton } from '@/components/layout/PageSkeletons';
import { WorkspaceShell } from '@/components/workspace/WorkspaceShell';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient, getServerUser } from '@/lib/supabase/server';
import {
  applyResolvedAssetUrl,
  batchResolveProjectAssetUrls,
  resolveProjectStepsArtifacts,
} from '@/lib/supabase/storage';
import type {
  ChangeLogRow,
  DefectRow,
  Project,
  ProjectStep,
  RequirementRow,
  TestCaseRow,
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

  const user = await getServerUser(supabase);

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/projects/${id}`)}`);
  }

  const [projectRes, stepsRes, reqsRes, logsRes, wbsRes, tcRes, defectsRes] = await Promise.all([
    supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single(),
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
    supabase
      .from('test_cases')
      .select('*')
      .eq('project_id', id)
      .order('created_at', { ascending: true }),
    supabase
      .from('defects')
      .select('*')
      .eq('project_id', id)
      .order('rpn', { ascending: false }),
  ]);

  if (projectRes.error || !projectRes.data) {
    notFound();
  }

  const rawProject = projectRes.data as Project;
  const rawSteps = (stepsRes.data ?? []) as ProjectStep[];
  const assetPaths: (string | null | undefined)[] = [
    rawProject.logo_url,
    ...rawSteps.map((s) => s.data_payload?.uploaded_artifact?.storagePath ?? s.data_payload?.uploaded_artifact?.url),
  ];
  const signedMap = await batchResolveProjectAssetUrls(supabase, assetPaths);
  const signedLogoUrl = applyResolvedAssetUrl(rawProject.logo_url, signedMap);
  const resolvedSteps = await resolveProjectStepsArtifacts(supabase, rawSteps, 3600, signedMap);

  return (
    <WorkspaceShell
      initialProject={{ ...rawProject, logo_url: signedLogoUrl }}
      initialSteps={resolvedSteps}
      initialRequirements={(reqsRes.data ?? []) as RequirementRow[]}
      initialChangeLogs={(logsRes.data ?? []) as ChangeLogRow[]}
      initialWbsTasks={(wbsRes.data ?? []) as WbsTaskRow[]}
      initialTestCases={(tcRes.data ?? []) as TestCaseRow[]}
      initialDefects={(defectsRes.data ?? []) as DefectRow[]}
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
    <Suspense fallback={<WorkspaceSkeleton />}>
      <ProjectWorkspaceContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
