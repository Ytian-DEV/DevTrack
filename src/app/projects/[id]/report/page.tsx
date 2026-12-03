import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import { ReportPrintView } from '@/components/workspace/ReportPrintView';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import {
  resolveProjectAssetUrl,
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

interface ProjectReportPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ autoprint?: string }>;
}

async function ProjectReportContent({
  params,
  searchParams,
}: ProjectReportPageProps) {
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
    redirect(`/login?next=${encodeURIComponent(`/projects/${id}/report`)}`);
  }

  const { data: projectData, error: projectError } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (projectError || !projectData) {
    notFound();
  }

  const [stepsRes, reqsRes, logsRes, wbsRes, tcRes, defectsRes] = await Promise.all([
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

  const rawProject = projectData as Project;
  const [signedLogoUrl, resolvedSteps] = await Promise.all([
    resolveProjectAssetUrl(supabase, rawProject.logo_url),
    resolveProjectStepsArtifacts(supabase, (stepsRes.data ?? []) as ProjectStep[]),
  ]);

  return (
    <ReportPrintView
      bundle={{
        project: { ...rawProject, logo_url: signedLogoUrl },
        steps: resolvedSteps,
        requirements: (reqsRes.data ?? []) as RequirementRow[],
        changeLogs: (logsRes.data ?? []) as ChangeLogRow[],
        wbsTasks: (wbsRes.data ?? []) as WbsTaskRow[],
        testCases: (tcRes.data ?? []) as TestCaseRow[],
        defects: (defectsRes.data ?? []) as DefectRow[],
      }}
      autoPrint={query.autoprint === '1'}
    />
  );
}

export default function ProjectReportPage({
  params,
  searchParams,
}: ProjectReportPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FFFFFF] text-sm text-[#6B6B68]">
          Compiling SDLC report...
        </div>
      }
    >
      <ProjectReportContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
