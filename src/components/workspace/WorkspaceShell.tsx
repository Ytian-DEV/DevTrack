'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FloatingRail } from '@/components/layout/FloatingRail';
import { PhaseSidebar } from '@/components/workspace/PhaseSidebar';
import { ProjectLogoModal } from '@/components/workspace/ProjectLogoModal';
import { QualityCompassModal } from '@/components/workspace/QualityCompassModal';
import { StepEditor } from '@/components/workspace/StepEditor';
import { TopProgressBar } from '@/components/workspace/TopProgressBar';
import { computeProjectProgress, isPhaseUnlocked, type StepStatusRecord } from '@/lib/sdlc/gating';
import {
  ALL_STEPS,
  QUALITY_ETHICS_CHECKS,
  QUALITY_ISO_ATTRIBUTES,
  getStepByKey,
} from '@/lib/sdlc/phases';
import { downloadMarkdownReport } from '@/lib/sdlc/report-generator';
import { createClient } from '@/lib/supabase/client';
import type {
  ChangeLogRow,
  DefectRow,
  Project,
  ProjectStep,
  QualityCompassState,
  RequirementRow,
  StepStatus,
  TestCaseRow,
  WbsTaskRow,
} from '@/types/database';

interface WorkspaceShellProps {
  initialProject: Project;
  initialSteps: ProjectStep[];
  initialRequirements: RequirementRow[];
  initialChangeLogs: ChangeLogRow[];
  initialWbsTasks: WbsTaskRow[];
  initialTestCases: TestCaseRow[];
  initialDefects: DefectRow[];
  userId: string;
  userEmail: string;
  initialStepKey?: string;
}

export function WorkspaceShell({
  initialProject,
  initialSteps,
  initialRequirements,
  initialChangeLogs,
  initialWbsTasks,
  initialTestCases,
  initialDefects,
  userId,
  userEmail,
  initialStepKey,
}: WorkspaceShellProps) {
  const router = useRouter();
  const [project, setProject] = useState<Project>(initialProject);
  const [stepsMap, setStepsMap] = useState<Record<string, ProjectStep>>(() => {
    const map: Record<string, ProjectStep> = {};
    for (const step of initialSteps) {
      map[step.step_key] = step;
    }
    return map;
  });

  const [requirements, setRequirements] = useState<RequirementRow[]>(initialRequirements);
  const [changeLogs, setChangeLogs] = useState<ChangeLogRow[]>(initialChangeLogs);
  const [wbsTasks, setWbsTasks] = useState<WbsTaskRow[]>(initialWbsTasks);
  const [testCases, setTestCases] = useState<TestCaseRow[]>(initialTestCases);
  const [defects, setDefects] = useState<DefectRow[]>(initialDefects);

  const initialComputed = useMemo(
    () => computeProjectProgress(Object.values(stepsMap), project.mode),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [activeStepKey, setActiveStepKey] = useState<string>(() => {
    if (initialStepKey && getStepByKey(initialStepKey)) {
      const requested = getStepByKey(initialStepKey)!;
      if (isPhaseUnlocked(requested.phaseNumber, initialProject.mode, stepsMap)) {
        return requested.key;
      }
    }
    return initialComputed.nextStepKey;
  });

  const [compassOpen, setCompassOpen] = useState(false);
  const [logoModalOpen, setLogoModalOpen] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingStepRef = useRef<ProjectStep | null>(null);
  const stepsMapRef = useRef(stepsMap);
  const projectRef = useRef(project);

  useEffect(() => {
    stepsMapRef.current = stepsMap;
  }, [stepsMap]);

  useEffect(() => {
    projectRef.current = project;
  }, [project]);

  const statusSignature = ALL_STEPS.map(
    (s) => stepsMap[s.key]?.status ?? 'not_started'
  ).join('|');

  const stepStatusMap = useMemo(() => {
    const statuses = statusSignature.split('|');
    const map: Record<string, StepStatusRecord> = {};
    ALL_STEPS.forEach((s, idx) => {
      map[s.key] = {
        step_key: s.key,
        status: (statuses[idx] as StepStatus) || 'not_started',
      };
    });
    return map;
  }, [statusSignature]);

  const progress = useMemo(
    () => computeProjectProgress(Object.values(stepStatusMap), project.mode),
    [stepStatusMap, project.mode]
  );

  const activeStepDef = getStepByKey(activeStepKey) ?? ALL_STEPS[0];
  const activeStepRecord: ProjectStep = stepsMap[activeStepDef.key] ?? {
    id: `temp-${activeStepDef.key}`,
    project_id: project.id,
    phase_number: activeStepDef.phaseNumber,
    step_key: activeStepDef.key,
    status: 'not_started',
    data_payload: { fields: {}, notes: '' },
    artifact_url: null,
    updated_at: initialProject.updated_at,
  };

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const persistStep = useCallback(
    async (stepToSave: ProjectStep, nextStepsMap: Record<string, ProjectStep>) => {
      setSaveState('saving');
      setSaveError(null);
      try {
        const supabase = createClient();
        const currentProject = projectRef.current;
        const { error } = await supabase
          .from('project_steps')
          .upsert(
            {
              project_id: currentProject.id,
              phase_number: stepToSave.phase_number,
              step_key: stepToSave.step_key,
              status: stepToSave.status,
              data_payload: stepToSave.data_payload,
              artifact_url: stepToSave.artifact_url,
            },
            { onConflict: 'project_id,step_key' }
          );

        if (error) {
          setSaveState('error');
          setSaveError(error.message);
          return;
        }

        const updatedProgress = computeProjectProgress(
          Object.values(nextStepsMap),
          currentProject.mode
        );

        if (updatedProgress.computedCurrentPhase !== currentProject.current_phase) {
          await supabase
            .from('projects')
            .update({ current_phase: updatedProgress.computedCurrentPhase })
            .eq('id', currentProject.id)
            .eq('user_id', userId);

          setProject((prev) => ({
            ...prev,
            current_phase: updatedProgress.computedCurrentPhase,
          }));
        }

        setSaveState('saved');
      } catch (err) {
        setSaveState('error');
        setSaveError(err instanceof Error ? err.message : 'Failed to save step.');
      }
    },
    [userId]
  );

  const handleUpdateStep = useCallback(
    (
      stepKey: string,
      patch: Partial<Pick<ProjectStep, 'status' | 'data_payload' | 'artifact_url'>>,
      immediate = false
    ) => {
      const currentMap = stepsMapRef.current;
      const existing = currentMap[stepKey] ?? {
        id: `temp-${stepKey}`,
        project_id: projectRef.current.id,
        phase_number: getStepByKey(stepKey)?.phaseNumber ?? 0,
        step_key: stepKey,
        status: 'not_started' as const,
        data_payload: { fields: {}, notes: '' },
        artifact_url: null,
        updated_at: new Date().toISOString(),
      };

      const updatedStep: ProjectStep = {
        ...existing,
        ...patch,
        updated_at: new Date().toISOString(),
      };

      const nextMap: Record<string, ProjectStep> = {
        ...currentMap,
        [stepKey]: updatedStep,
      };

      stepsMapRef.current = nextMap;
      setStepsMap(nextMap);
      pendingStepRef.current = updatedStep;

      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }

      if (immediate) {
        void persistStep(updatedStep, nextMap);
      } else {
        setSaveState('saving');
        saveTimerRef.current = setTimeout(() => {
          void persistStep(updatedStep, nextMap);
        }, 750);
      }
    },
    [persistStep]
  );

  const handleSelectStep = useCallback((stepKey: string) => {
    const target = getStepByKey(stepKey);
    if (!target) return;
    if (!isPhaseUnlocked(target.phaseNumber, projectRef.current.mode, stepsMapRef.current)) {
      return;
    }
    setActiveStepKey(stepKey);

    if (typeof window !== 'undefined') {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('step', stepKey);
      window.history.replaceState({}, '', nextUrl.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  async function handleUpdateCompass(nextCompass: QualityCompassState) {
    setProject((prev) => ({
      ...prev,
      quality_compass: nextCompass,
    }));

    try {
      const supabase = createClient();
      await supabase
        .from('projects')
        .update({ quality_compass: nextCompass })
        .eq('id', project.id)
        .eq('user_id', userId);
    } catch {
      // Non-blocking compass update
    }
  }

  const handleExportMarkdown = useCallback(() => {
    downloadMarkdownReport({
      project: projectRef.current,
      steps: Object.values(stepsMapRef.current),
      requirements,
      changeLogs,
      wbsTasks,
      testCases,
      defects,
    });
  }, [requirements, changeLogs, wbsTasks, testCases, defects]);

  const handleJumpToNextStep = useCallback(() => {
    handleSelectStep(progress.nextStepKey);
  }, [handleSelectStep, progress.nextStepKey]);

  const handleScrollToPhases = useCallback(() => {
    if (typeof document === 'undefined') return;
    document
      .getElementById('project-phases-navigator')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleOpenCompass = useCallback(() => {
    setCompassOpen(true);
  }, []);

  const handleOpenLogoModal = useCallback(() => {
    setLogoModalOpen(true);
  }, []);

  const handleLogoUpdated = useCallback(
    (nextSignedLogoUrl: string | null) => {
      setProject((prev) => ({
        ...prev,
        logo_url: nextSignedLogoUrl,
      }));
      router.refresh();
    },
    [router]
  );

  const compass = project.quality_compass ?? {};
  const compassTotal = QUALITY_ISO_ATTRIBUTES.length + QUALITY_ETHICS_CHECKS.length;
  const compassChecked =
    QUALITY_ISO_ATTRIBUTES.filter((i) => compass.isoAttributes?.[i.id]).length +
    QUALITY_ETHICS_CHECKS.filter((i) => compass.ethicsChecks?.[i.id]).length;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className="mx-auto flex max-w-[1440px] items-start gap-[24px] p-4 sm:p-[24px]">
        <FloatingRail
          mode="workspace"
          activeSection={compassOpen ? 'compass' : 'phases'}
          onNavigatePhases={handleScrollToPhases}
          onOpenCompass={handleOpenCompass}
        />

        <div className="flex min-w-0 flex-1 flex-col gap-[24px]">
          <TopProgressBar
            project={project}
            progress={progress}
            compassChecked={compassChecked}
            compassTotal={compassTotal}
            onJumpToNextStep={handleJumpToNextStep}
            onScrollToPhases={handleScrollToPhases}
            onOpenCompass={handleOpenCompass}
            onEditLogo={handleOpenLogoModal}
            onExportMarkdown={handleExportMarkdown}
          />

          <main>
            <StepEditor
              key={activeStepDef.key}
              project={project}
              userId={userId}
              userEmail={userEmail}
              mode={project.mode}
              stepDef={activeStepDef}
              stepRecord={activeStepRecord}
              requirements={requirements}
              changeLogs={changeLogs}
              wbsTasks={wbsTasks}
              testCases={testCases}
              defects={defects}
              liveCounts={{
                requirementsCount: requirements.length,
                changeLogsCount: changeLogs.length,
                wbsTasksCount: wbsTasks.length,
                testCasesCount: testCases.length,
                defectsCount: defects.length,
              }}
              saveState={saveState}
              saveError={saveError}
              compassChecked={compassChecked}
              compassTotal={compassTotal}
              onOpenCompass={handleOpenCompass}
              onEditLogo={handleOpenLogoModal}
              phaseNavigator={
                <PhaseSidebar
                  mode={project.mode}
                  activeStepKey={activeStepKey}
                  stepsByKey={stepStatusMap}
                  onSelectStep={handleSelectStep}
                />
              }
              onRequirementsChange={setRequirements}
              onChangeLogsChange={setChangeLogs}
              onWbsTasksChange={setWbsTasks}
              onTestCasesChange={setTestCases}
              onDefectsChange={setDefects}
              onUpdateStep={handleUpdateStep}
              onNavigateStep={handleSelectStep}
              onRetrySave={() => {
                if (pendingStepRef.current) {
                  void persistStep(pendingStepRef.current, stepsMap);
                }
              }}
            />
          </main>
        </div>
      </div>

      <QualityCompassModal
        open={compassOpen}
        onOpenChange={setCompassOpen}
        compass={compass}
        onUpdateCompass={handleUpdateCompass}
      />

      <ProjectLogoModal
        open={logoModalOpen}
        onOpenChange={setLogoModalOpen}
        projectId={project.id}
        projectName={project.name}
        userId={userId}
        currentLogoUrl={project.logo_url}
        onLogoUpdated={handleLogoUpdated}
      />
    </div>
  );
}
