'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { PhaseSidebar } from '@/components/workspace/PhaseSidebar';
import { QualityCompassModal } from '@/components/workspace/QualityCompassModal';
import { StepEditor } from '@/components/workspace/StepEditor';
import { TopProgressBar } from '@/components/workspace/TopProgressBar';
import { computeProjectProgress, isPhaseUnlocked } from '@/lib/sdlc/gating';
import { ALL_STEPS, getStepByKey } from '@/lib/sdlc/phases';
import { downloadMarkdownReport } from '@/lib/sdlc/report-generator';
import { createClient } from '@/lib/supabase/client';
import type {
  ChangeLogRow,
  DefectRow,
  Project,
  ProjectStep,
  QualityCompassState,
  RequirementRow,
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

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [compassOpen, setCompassOpen] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingStepRef = useRef<ProjectStep | null>(null);

  const stepsList = useMemo(() => Object.values(stepsMap), [stepsMap]);
  const progress = useMemo(
    () => computeProjectProgress(stepsList, project.mode),
    [stepsList, project.mode]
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

  async function persistStep(stepToSave: ProjectStep, nextStepsMap: Record<string, ProjectStep>) {
    setSaveState('saving');
    setSaveError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('project_steps')
        .upsert(
          {
            project_id: project.id,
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
        project.mode
      );

      if (updatedProgress.computedCurrentPhase !== project.current_phase) {
        await supabase
          .from('projects')
          .update({ current_phase: updatedProgress.computedCurrentPhase })
          .eq('id', project.id)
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
  }

  function handleUpdateStep(
    stepKey: string,
    patch: Partial<Pick<ProjectStep, 'status' | 'data_payload' | 'artifact_url'>>,
    immediate = false
  ) {
    const existing = stepsMap[stepKey] ?? {
      id: `temp-${stepKey}`,
      project_id: project.id,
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
      ...stepsMap,
      [stepKey]: updatedStep,
    };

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
  }

  function handleSelectStep(stepKey: string) {
    const target = getStepByKey(stepKey);
    if (!target) return;
    if (!isPhaseUnlocked(target.phaseNumber, project.mode, stepsMap)) {
      return;
    }
    setActiveStepKey(stepKey);
    setMobileSidebarOpen(false);

    if (typeof window !== 'undefined') {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('step', stepKey);
      window.history.replaceState({}, '', nextUrl.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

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

  function handleExportMarkdown() {
    downloadMarkdownReport({
      project,
      steps: stepsList,
      requirements,
      changeLogs,
      wbsTasks,
      testCases,
      defects,
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF]">
      <TopProgressBar
        project={project}
        progress={progress}
        onJumpToNextStep={() => handleSelectStep(progress.nextStepKey)}
        onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
        onExportMarkdown={handleExportMarkdown}
      />

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <div className="hidden w-76 shrink-0 lg:block">
          <div className="sticky top-14 h-[calc(100vh-3.5rem)]">
            <PhaseSidebar
              mode={project.mode}
              activeStepKey={activeStepKey}
              stepsByKey={stepsMap}
              compass={project.quality_compass ?? {}}
              onSelectStep={handleSelectStep}
              onOpenCompass={() => setCompassOpen(true)}
            />
          </div>
        </div>

        {/* Mobile Drawer Sidebar */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/20"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative z-50 flex h-full w-80 max-w-[85vw] flex-col bg-[#F7F7F5] shadow-xl">
              <div className="flex items-center justify-between border-b border-[#E5E5E3] px-4 py-3">
                <span className="text-xs font-semibold text-[#1F1F1F]">Phases 0–8</span>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  aria-label="Close sidebar"
                  className="rounded p-1 text-[#6B6B68] hover:bg-[#EFEFEC]"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <PhaseSidebar
                  mode={project.mode}
                  activeStepKey={activeStepKey}
                  stepsByKey={stepsMap}
                  compass={project.quality_compass ?? {}}
                  onSelectStep={handleSelectStep}
                  onOpenCompass={() => {
                    setMobileSidebarOpen(false);
                    setCompassOpen(true);
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Main Step Canvas */}
        <main className="flex-1 overflow-y-auto bg-[#FFFFFF]">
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

      <QualityCompassModal
        open={compassOpen}
        onOpenChange={setCompassOpen}
        compass={project.quality_compass ?? {}}
        onUpdateCompass={handleUpdateCompass}
      />
    </div>
  );
}
