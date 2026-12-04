'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  Lightbulb,
  Link2,
  Loader2,
  Lock,
  Paperclip,
  Square,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';

function ToolLoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-24 w-full" />
      </div>
      <div className="space-y-3 rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-32 w-full" />
      </div>
    </div>
  );
}

const AgileKanbanBurndownTool = dynamic(
  () => import('@/components/workspace/tools/AgileKanbanBurndownTool').then((m) => m.AgileKanbanBurndownTool),
  { loading: ToolLoadingSkeleton }
);
const AnalysisModelsTool = dynamic(
  () => import('@/components/workspace/tools/AnalysisModelsTool').then((m) => m.AnalysisModelsTool),
  { loading: ToolLoadingSkeleton }
);
const ArchitectureDesignTool = dynamic(
  () => import('@/components/workspace/tools/ArchitectureDesignTool').then((m) => m.ArchitectureDesignTool),
  { loading: ToolLoadingSkeleton }
);
const ClosurePostmortemTool = dynamic(
  () => import('@/components/workspace/tools/ClosurePostmortemTool').then((m) => m.ClosurePostmortemTool),
  { loading: ToolLoadingSkeleton }
);
const ComponentDesignTool = dynamic(
  () => import('@/components/workspace/tools/ComponentDesignTool').then((m) => m.ComponentDesignTool),
  { loading: ToolLoadingSkeleton }
);
const CostBenefitCalculatorTool = dynamic(
  () => import('@/components/workspace/tools/CostBenefitCalculatorTool').then((m) => m.CostBenefitCalculatorTool),
  { loading: ToolLoadingSkeleton }
);
const DataDesignTool = dynamic(
  () => import('@/components/workspace/tools/DataDesignTool').then((m) => m.DataDesignTool),
  { loading: ToolLoadingSkeleton }
);
const DefectRpnTrackerTool = dynamic(
  () => import('@/components/workspace/tools/DefectRpnTrackerTool').then((m) => m.DefectRpnTrackerTool),
  { loading: ToolLoadingSkeleton }
);
const DefensiveCicdTool = dynamic(
  () => import('@/components/workspace/tools/DefensiveCicdTool').then((m) => m.DefensiveCicdTool),
  { loading: ToolLoadingSkeleton }
);
const DrivingForceTool = dynamic(
  () => import('@/components/workspace/tools/DrivingForceTool').then((m) => m.DrivingForceTool),
  { loading: ToolLoadingSkeleton }
);
const FpaEstimatorTool = dynamic(
  () => import('@/components/workspace/tools/FpaEstimatorTool').then((m) => m.FpaEstimatorTool),
  { loading: ToolLoadingSkeleton }
);
const MaintenanceBacklogTool = dynamic(
  () => import('@/components/workspace/tools/MaintenanceBacklogTool').then((m) => m.MaintenanceBacklogTool),
  { loading: ToolLoadingSkeleton }
);
const MaintenanceChangelogTool = dynamic(
  () => import('@/components/workspace/tools/MaintenanceChangelogTool').then((m) => m.MaintenanceChangelogTool),
  { loading: ToolLoadingSkeleton }
);
const PitchDeckTool = dynamic(
  () => import('@/components/workspace/tools/PitchDeckTool').then((m) => m.PitchDeckTool),
  { loading: ToolLoadingSkeleton }
);
const RdmChangeLogTool = dynamic(
  () => import('@/components/workspace/tools/RdmChangeLogTool').then((m) => m.RdmChangeLogTool),
  { loading: ToolLoadingSkeleton }
);
const RequirementsMappingTool = dynamic(
  () => import('@/components/workspace/tools/RequirementsMappingTool').then((m) => m.RequirementsMappingTool),
  { loading: ToolLoadingSkeleton }
);
const RolloutDocsTool = dynamic(
  () => import('@/components/workspace/tools/RolloutDocsTool').then((m) => m.RolloutDocsTool),
  { loading: ToolLoadingSkeleton }
);
const ScopeStatementTool = dynamic(
  () => import('@/components/workspace/tools/ScopeStatementTool').then((m) => m.ScopeStatementTool),
  { loading: ToolLoadingSkeleton }
);
const StakeholdersSurveyTool = dynamic(
  () => import('@/components/workspace/tools/StakeholdersSurveyTool').then((m) => m.StakeholdersSurveyTool),
  { loading: ToolLoadingSkeleton }
);
const SteepleFeasibilityTool = dynamic(
  () => import('@/components/workspace/tools/SteepleFeasibilityTool').then((m) => m.SteepleFeasibilityTool),
  { loading: ToolLoadingSkeleton }
);
const TestCaseRtmTool = dynamic(
  () => import('@/components/workspace/tools/TestCaseRtmTool').then((m) => m.TestCaseRtmTool),
  { loading: ToolLoadingSkeleton }
);
const TestExecutionCyclesTool = dynamic(
  () => import('@/components/workspace/tools/TestExecutionCyclesTool').then((m) => m.TestExecutionCyclesTool),
  { loading: ToolLoadingSkeleton }
);
const UiUxAuditTool = dynamic(
  () => import('@/components/workspace/tools/UiUxAuditTool').then((m) => m.UiUxAuditTool),
  { loading: ToolLoadingSkeleton }
);
const WbsGanttTool = dynamic(
  () => import('@/components/workspace/tools/WbsGanttTool').then((m) => m.WbsGanttTool),
  { loading: ToolLoadingSkeleton }
);
import { validateStepForCompletion, type StepLiveCounts } from '@/lib/sdlc/gating';
import {
  getNextStep,
  getPhaseByNumber,
  getPreviousStep,
  type StepDefinition,
} from '@/lib/sdlc/phases';
import { createClient } from '@/lib/supabase/client';
import {
  extractProjectAssetPath,
  PROJECT_ASSETS_BUCKET,
  toProjectAssetUri,
} from '@/lib/supabase/storage';
import { cn } from '@/lib/utils';
import { MATTE_BANNER, MATTE_CHECKED_CARD } from '@/lib/ui/tones';
import type {
  ChangeLogRow,
  DefectRow,
  Project,
  ProjectMode,
  ProjectStep,
  RequirementRow,
  StepDataPayload,
  StepStatus,
  TestCaseRow,
  UploadedArtifactMeta,
  WbsTaskRow,
} from '@/types/database';

const SPECIALIZED_STEP_KEYS = new Set([
  'p1_driving_force',
  'p1_steeple',
  'p1_feasibility',
  'p2_stakeholders_survey',
  'p2_ur_fr_mapping',
  'p2_rdm_changelog',
  'p2_analysis_models',
  'p3_scope_statement',
  'p3_fpa_effort',
  'p3_wbs_gantt',
  'p4_data_design',
  'p4_architecture',
  'p4_uiux_audit',
  'p4_component_design',
  'p5_agile_board',
  'p5_defensive_cicd',
  'p6_test_plan',
  'p6_rtm',
  'p6_defects_rpn',
  'p7_rollout_docs',
  'p7_pitch_closure',
  'p7_closure',
  'p8_changelog_monitoring',
  'p8_v2_backlog',
]);

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface StepEditorProps {
  project: Project;
  userId: string;
  userEmail: string;
  mode: ProjectMode;
  stepDef: StepDefinition;
  stepRecord: ProjectStep;
  requirements: RequirementRow[];
  changeLogs: ChangeLogRow[];
  wbsTasks: WbsTaskRow[];
  testCases: TestCaseRow[];
  defects: DefectRow[];
  liveCounts: StepLiveCounts;
  saveState: 'idle' | 'saving' | 'saved' | 'error';
  saveError: string | null;
  onRequirementsChange: (next: RequirementRow[]) => void;
  onChangeLogsChange: (next: ChangeLogRow[]) => void;
  onWbsTasksChange: (next: WbsTaskRow[]) => void;
  onTestCasesChange: (next: TestCaseRow[]) => void;
  onDefectsChange: (next: DefectRow[]) => void;
  onUpdateStep: (
    stepKey: string,
    patch: Partial<Pick<ProjectStep, 'status' | 'data_payload' | 'artifact_url'>>,
    immediate?: boolean
  ) => void;
  onNavigateStep: (stepKey: string) => void;
  onRetrySave: () => void;
}

export function StepEditor({
  project,
  userId,
  userEmail,
  mode,
  stepDef,
  stepRecord,
  requirements,
  changeLogs,
  wbsTasks,
  testCases,
  defects,
  liveCounts,
  saveState,
  saveError,
  onRequirementsChange,
  onChangeLogsChange,
  onWbsTasksChange,
  onTestCasesChange,
  onDefectsChange,
  onUpdateStep,
  onNavigateStep,
  onRetrySave,
}: StepEditorProps) {
  const projectId = project.id;
  const phase = getPhaseByNumber(stepDef.phaseNumber)!;
  const previousStep = getPreviousStep(stepDef.key);
  const nextStep = getNextStep(stepDef.key);

  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [gatingError, setGatingError] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [removingFile, setRemovingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const payload: StepDataPayload = stepRecord.data_payload ?? { fields: {}, notes: '' };
  const fieldValues = payload.fields ?? {};
  const isSpecializedStep = SPECIALIZED_STEP_KEYS.has(stepDef.key);

  function updateSubPayload<K extends keyof StepDataPayload>(
    subKey: K,
    subValue: StepDataPayload[K]
  ) {
    setGatingError(null);
    const nextPayload: StepDataPayload = {
      ...payload,
      [subKey]: subValue,
    };
    const nextStatus: StepStatus =
      stepRecord.status === 'not_started' ? 'in_progress' : stepRecord.status;

    onUpdateStep(stepDef.key, {
      status: nextStatus,
      data_payload: nextPayload,
    });
  }

  function updateField(key: string, value: string | string[]) {
    setGatingError(null);
    const nextPayload: StepDataPayload = {
      ...payload,
      fields: {
        ...fieldValues,
        [key]: value,
      },
    };
    const nextStatus: StepStatus =
      stepRecord.status === 'not_started' ? 'in_progress' : stepRecord.status;

    onUpdateStep(stepDef.key, {
      status: nextStatus,
      data_payload: nextPayload,
    });
  }

  function toggleChecklistOption(fieldKey: string, optionValue: string) {
    const current = Array.isArray(fieldValues[fieldKey])
      ? (fieldValues[fieldKey] as string[])
      : [];
    const exists = current.includes(optionValue);
    const updated = exists
      ? current.filter((item) => item !== optionValue)
      : [...current, optionValue];
    updateField(fieldKey, updated);
  }

  function handleNotesChange(notes: string) {
    setGatingError(null);
    const nextStatus: StepStatus =
      stepRecord.status === 'not_started' && notes.trim().length > 0
        ? 'in_progress'
        : stepRecord.status;

    onUpdateStep(stepDef.key, {
      status: nextStatus,
      data_payload: {
        ...payload,
        notes,
      },
    });
  }

  function handleArtifactUrlChange(url: string) {
    setGatingError(null);
    onUpdateStep(stepDef.key, {
      artifact_url: url,
    });
  }

  function handleStatusChange(nextStatus: StepStatus) {
    setGatingError(null);
    if (mode === 'full_se' && nextStatus === 'skipped') {
      setGatingError('Skipped / N/A is only available in Solo mode.');
      return;
    }

    if (nextStatus === 'completed') {
      const check = validateStepForCompletion(
        stepDef,
        mode,
        payload,
        stepRecord.artifact_url,
        liveCounts
      );
      if (!check.valid) {
        setGatingError(check.reason ?? 'Required fields or artifact missing.');
        return;
      }
    }

    onUpdateStep(stepDef.key, { status: nextStatus }, true);
  }

  async function handleArtifactUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File must be 10 MB or less.');
      return;
    }

    setUploadingFile(true);
    try {
      const supabase = createClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${userId}/${projectId}/${stepDef.key}/${Date.now()}-${safeName}`;
      const { error } = await supabase.storage
        .from(PROJECT_ASSETS_BUCKET)
        .upload(path, file, { upsert: true });

      if (error) {
        setUploadError(error.message);
        return;
      }

      const { data: signedData } = await supabase.storage
        .from(PROJECT_ASSETS_BUCKET)
        .createSignedUrl(path, 3600);

      const uploadedMeta: UploadedArtifactMeta = {
        url: signedData?.signedUrl ?? toProjectAssetUri(path),
        storagePath: path,
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        uploadedAt: new Date().toISOString(),
      };

      setGatingError(null);
      onUpdateStep(
        stepDef.key,
        {
          data_payload: {
            ...payload,
            artifact_name: file.name,
            uploaded_artifact: uploadedMeta,
          },
        },
        true
      );
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'File upload failed.');
    } finally {
      setUploadingFile(false);
    }
  }

  async function handleRemoveUploadedFile() {
    const targetPath =
      uploadedArtifact?.storagePath ?? extractProjectAssetPath(uploadedArtifact?.url);

    setRemovingFile(true);
    try {
      if (targetPath) {
        try {
          const supabase = createClient();
          await supabase.storage.from(PROJECT_ASSETS_BUCKET).remove([targetPath]);
        } catch {
          // Non-blocking storage cleanup
        }
      }

      onUpdateStep(
        stepDef.key,
        {
          data_payload: {
            ...payload,
            artifact_name: undefined,
            uploaded_artifact: null,
          },
        },
        true
      );
    } finally {
      setRemovingFile(false);
    }
  }

  function handleSaveAndContinue() {
    setGatingError(null);
    const check = validateStepForCompletion(
      stepDef,
      mode,
      payload,
      stepRecord.artifact_url,
      liveCounts
    );

    if (!check.valid) {
      setGatingError(check.reason ?? 'Complete required inputs before advancing.');
      return;
    }

    const nextStatus: StepStatus =
      mode === 'solo' && stepRecord.status === 'skipped' ? 'skipped' : 'completed';

    onUpdateStep(stepDef.key, { status: nextStatus }, true);

    if (nextStep) {
      onNavigateStep(nextStep.key);
    }
  }

  const uploadedArtifact = payload.uploaded_artifact;
  const isUploadedImage = Boolean(
    uploadedArtifact?.mimeType?.startsWith('image/') ||
      (uploadedArtifact?.name && /\.(png|jpe?g|svg|webp)$/i.test(uploadedArtifact.name))
  );

  return (
    <div
      className={cn(
        'mx-auto px-4 py-8 sm:px-8',
        isSpecializedStep ? 'max-w-5xl' : 'max-w-3xl'
      )}
    >
      {/* Step Header */}
      <div className="overflow-hidden rounded-xl border border-[#E4E4DF] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(31,31,31,0.04)]">
        <div className={cn('h-1 w-full', phase.badgeBg)} />
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
                  phase.badgeBg,
                  phase.badgeText,
                  phase.badgeBorder
                )}
              >
                <span className="font-mono text-[10px] font-semibold">{phase.code}</span>
                <span>{phase.title}</span>
              </span>
              <span className="rounded border border-[#E4E4DF] bg-[#F6F6F3] px-2 py-0.5 font-mono text-[11px] font-medium text-[#1F1F1F]">
                {stepDef.code}
              </span>

              {saveState === 'saving' && (
                <span className="inline-flex items-center gap-1 text-[11px] text-[#6B6B68]">
                  <Loader2 className="size-3 animate-spin" />
                  Saving...
                </span>
              )}
              {saveState === 'saved' && (
                <span className="inline-flex items-center gap-1 text-[11px] text-[#228564]">
                  <CheckCircle2 className="size-3" />
                  Saved
                </span>
              )}
              {saveState === 'error' && (
                <button
                  type="button"
                  onClick={onRetrySave}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#C84A4A] underline"
                >
                  Save failed — Retry
                </button>
              )}
            </div>

            <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-[#1F1F1F]">
              {stepDef.title}
            </h2>
            <p className="mt-1 text-sm text-[#6B6B68]">{stepDef.subtitle}</p>
          </div>

          <div className="shrink-0">
            <Label className="mb-1 block text-[11px] font-medium text-[#6B6B68]">
              Status
            </Label>
            <Select
              value={stepRecord.status}
              onValueChange={(val) => {
                if (val) handleStatusChange(val as StepStatus);
              }}
            >
              <SelectTrigger className="h-8 w-[165px] border-[#E4E4DF] bg-[#FFFFFF] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="not_started">Not Started</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                {mode === 'solo' && (
                  <SelectItem value="skipped">Skipped / N/A</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {saveError && (
        <div className={cn('mt-4 flex items-start gap-2 rounded-lg p-3 text-xs', MATTE_BANNER.error)}>
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* Collapsible Built-in SE Cheat Sheet */}
      <Collapsible
        open={cheatSheetOpen}
        onOpenChange={setCheatSheetOpen}
        className="mt-5 rounded-xl border border-[#E4E4DF] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(31,31,31,0.04)]"
      >
        <CollapsibleTrigger className="flex w-full items-center justify-between px-4 py-3 text-left">
          <div className="flex items-center gap-2.5">
            <span className="flex size-6 items-center justify-center rounded-md bg-[#1F1F1F] text-white">
              <BookOpen className="size-3.5" />
            </span>
            <span className="text-xs font-semibold text-[#1F1F1F]">
              SE Cheat Sheet
            </span>
            {stepDef.cheatSheet.exampleIds && (
              <div className="hidden items-center gap-1 sm:flex">
                {stepDef.cheatSheet.exampleIds.map((ex) => (
                  <span
                    key={ex}
                    className="rounded border border-[#E4E4DF] bg-[#F6F6F3] px-1.5 py-0.5 font-mono text-[10px] text-[#6B6B68]"
                  >
                    {ex}
                  </span>
                ))}
              </div>
            )}
          </div>
          <ChevronDown
            className={cn(
              'size-4 text-[#6B6B68] transition-transform',
              cheatSheetOpen && 'rotate-180'
            )}
          />
        </CollapsibleTrigger>

        <CollapsibleContent className="border-t border-[#E5E5E3] px-4 py-4">
          <p className="text-xs leading-relaxed text-[#1F1F1F]">
            {stepDef.cheatSheet.summary}
          </p>
          <ul className="mt-3 space-y-1.5">
            {stepDef.cheatSheet.keyConcepts.map((concept) => (
              <li
                key={concept}
                className="flex items-start gap-2 text-xs text-[#6B6B68]"
              >
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-[#1F1F1F]" />
                <span>{concept}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3.5 flex items-start gap-2 rounded-lg border border-[#E5E5E3] bg-[#FFFFFF] p-3 text-xs text-[#1F1F1F]">
            <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
            <span>
              <strong className="font-medium">Tip:</strong> {stepDef.cheatSheet.proTip}
            </span>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Main Step Workspace Content (Specialized Tool or Standard Form) */}
      <div className="mt-6">
        {stepDef.key === 'p1_driving_force' && (
          <DrivingForceTool
            value={payload.drivingForce}
            onChange={(next) => updateSubPayload('drivingForce', next)}
          />
        )}

        {stepDef.key === 'p1_steeple' && (
          <SteepleFeasibilityTool
            value={payload.steepleFeasibility}
            onChange={(next) => updateSubPayload('steepleFeasibility', next)}
          />
        )}

        {stepDef.key === 'p1_feasibility' && (
          <CostBenefitCalculatorTool
            value={payload.costBenefit}
            onChange={(next) => updateSubPayload('costBenefit', next)}
          />
        )}

        {stepDef.key === 'p2_stakeholders_survey' && (
          <StakeholdersSurveyTool
            value={payload.stakeholdersSurvey}
            onChange={(next) => updateSubPayload('stakeholdersSurvey', next)}
          />
        )}

        {stepDef.key === 'p2_ur_fr_mapping' && (
          <RequirementsMappingTool
            projectId={projectId}
            initialRequirements={requirements}
            onRequirementsCountChange={() => setGatingError(null)}
            onRowsChange={onRequirementsChange}
          />
        )}

        {stepDef.key === 'p2_rdm_changelog' && (
          <RdmChangeLogTool
            projectId={projectId}
            userEmail={userEmail}
            value={payload.rdmChecklist}
            initialChangeLogs={changeLogs}
            onChange={(next) => updateSubPayload('rdmChecklist', next)}
            onChangeLogsCountChange={() => setGatingError(null)}
            onLogsChange={onChangeLogsChange}
          />
        )}

        {stepDef.key === 'p2_analysis_models' && (
          <AnalysisModelsTool
            value={payload.analysisModels}
            onChange={(next) => updateSubPayload('analysisModels', next)}
          />
        )}

        {stepDef.key === 'p3_scope_statement' && (
          <ScopeStatementTool
            value={payload.scopeStatement}
            onChange={(next) => updateSubPayload('scopeStatement', next)}
          />
        )}

        {stepDef.key === 'p3_fpa_effort' && (
          <FpaEstimatorTool
            value={payload.fpaEstimator}
            onChange={(next) => updateSubPayload('fpaEstimator', next)}
          />
        )}

        {stepDef.key === 'p3_wbs_gantt' && (
          <WbsGanttTool
            projectId={projectId}
            tasks={wbsTasks}
            requirements={requirements}
            onTasksChange={(next) => {
              setGatingError(null);
              onWbsTasksChange(next);
            }}
          />
        )}

        {stepDef.key === 'p4_data_design' && (
          <DataDesignTool
            value={payload.dataDesign}
            onChange={(next) => updateSubPayload('dataDesign', next)}
          />
        )}

        {stepDef.key === 'p4_architecture' && (
          <ArchitectureDesignTool
            value={payload.architectureDesign}
            onChange={(next) => updateSubPayload('architectureDesign', next)}
          />
        )}

        {stepDef.key === 'p4_uiux_audit' && (
          <UiUxAuditTool
            value={payload.uiUxAudit}
            onChange={(next) => updateSubPayload('uiUxAudit', next)}
          />
        )}

        {stepDef.key === 'p4_component_design' && (
          <ComponentDesignTool
            value={payload.componentDesign}
            onChange={(next) => updateSubPayload('componentDesign', next)}
          />
        )}

        {stepDef.key === 'p5_agile_board' && (
          <AgileKanbanBurndownTool
            projectId={projectId}
            tasks={wbsTasks}
            onTasksChange={(next) => {
              setGatingError(null);
              onWbsTasksChange(next);
            }}
          />
        )}

        {stepDef.key === 'p5_defensive_cicd' && (
          <DefensiveCicdTool
            value={payload.defensiveCicd}
            onChange={(next) => updateSubPayload('defensiveCicd', next)}
          />
        )}

        {stepDef.key === 'p6_test_plan' && (
          <TestCaseRtmTool
            projectId={projectId}
            testCases={testCases}
            requirements={requirements}
            onTestCasesChange={(next) => {
              setGatingError(null);
              onTestCasesChange(next);
            }}
          />
        )}

        {stepDef.key === 'p6_rtm' && (
          <TestExecutionCyclesTool
            value={payload.testExecution}
            onChange={(next) => updateSubPayload('testExecution', next)}
          />
        )}

        {stepDef.key === 'p6_defects_rpn' && (
          <DefectRpnTrackerTool
            projectId={projectId}
            defects={defects}
            testCases={testCases}
            defectMeta={payload.defectMeta}
            onDefectsChange={(next) => {
              setGatingError(null);
              onDefectsChange(next);
            }}
            onDefectMetaChange={(next) => updateSubPayload('defectMeta', next)}
          />
        )}

        {stepDef.key === 'p7_rollout_docs' && (
          <RolloutDocsTool
            value={payload.rolloutDocs}
            onChange={(next) => updateSubPayload('rolloutDocs', next)}
          />
        )}

        {stepDef.key === 'p7_pitch_closure' && (
          <PitchDeckTool
            projectName={project.name}
            projectTagline={project.tagline}
            value={payload.pitchDeck}
            onChange={(next) => updateSubPayload('pitchDeck', next)}
          />
        )}

        {stepDef.key === 'p7_closure' && (
          <ClosurePostmortemTool
            value={payload.closurePostmortem}
            onChange={(next) => updateSubPayload('closurePostmortem', next)}
          />
        )}

        {stepDef.key === 'p8_changelog_monitoring' && (
          <MaintenanceChangelogTool
            value={payload.maintenance}
            onChange={(next) => updateSubPayload('maintenance', next)}
          />
        )}

        {stepDef.key === 'p8_v2_backlog' && (
          <MaintenanceBacklogTool
            value={payload.v2Backlog}
            onChange={(next) => updateSubPayload('v2Backlog', next)}
          />
        )}

        {!isSpecializedStep && (
          <div className="space-y-5 rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#1F1F1F]">
                Inputs
              </h3>
              {mode === 'full_se' && (
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#5562CE]">
                  <Lock className="size-3" />
                  Strict Gating
                </span>
              )}
            </div>

            {stepDef.fields.map((field) => {
              const rawValue = fieldValues[field.key];

              if (field.type === 'textarea') {
                return (
                  <div key={field.key} className="space-y-1.5">
                    <Label htmlFor={field.key} className="text-xs font-medium text-[#1F1F1F]">
                      {field.label}{' '}
                      {field.required && mode === 'full_se' && (
                        <span className="text-red-500">*</span>
                      )}
                    </Label>
                    <Textarea
                      id={field.key}
                      rows={4}
                      placeholder={field.placeholder}
                      value={typeof rawValue === 'string' ? rawValue : ''}
                      onChange={(e) => updateField(field.key, e.target.value)}
                      className="border-[#E5E5E3] bg-[#FFFFFF] text-sm"
                    />
                  </div>
                );
              }

              if (field.type === 'text') {
                return (
                  <div key={field.key} className="space-y-1.5">
                    <Label htmlFor={field.key} className="text-xs font-medium text-[#1F1F1F]">
                      {field.label}{' '}
                      {field.required && mode === 'full_se' && (
                        <span className="text-red-500">*</span>
                      )}
                    </Label>
                    <Input
                      id={field.key}
                      type="text"
                      placeholder={field.placeholder}
                      value={typeof rawValue === 'string' ? rawValue : ''}
                      onChange={(e) => updateField(field.key, e.target.value)}
                      className="h-9 border-[#E5E5E3] bg-[#FFFFFF] text-sm"
                    />
                  </div>
                );
              }

              if (field.type === 'select' && field.options) {
                return (
                  <div key={field.key} className="space-y-1.5">
                    <Label className="text-xs font-medium text-[#1F1F1F]">
                      {field.label}{' '}
                      {field.required && mode === 'full_se' && (
                        <span className="text-red-500">*</span>
                      )}
                    </Label>
                    <Select
                      value={typeof rawValue === 'string' ? rawValue : ''}
                      onValueChange={(val) => {
                        if (val) updateField(field.key, val);
                      }}
                    >
                      <SelectTrigger className="h-9 w-full border-[#E5E5E3] bg-[#FFFFFF] text-sm">
                        <SelectValue placeholder="Select an option..." />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                );
              }

              if (field.type === 'checklist' && field.options) {
                const selectedItems = Array.isArray(rawValue) ? rawValue : [];
                return (
                  <div key={field.key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-medium text-[#1F1F1F]">
                        {field.label}{' '}
                        {field.required && mode === 'full_se' && (
                          <span className="text-red-500">*</span>
                        )}
                      </Label>
                      <span className="text-[11px] font-medium text-[#6B6B68] tabular-nums">
                        {selectedItems.length}/{field.options.length}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {field.options.map((opt) => {
                        const checked = selectedItems.includes(opt.value);
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => toggleChecklistOption(field.key, opt.value)}
                            className={cn(
                              'flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-xs transition-colors',
                              checked
                                ? cn(MATTE_CHECKED_CARD, 'text-[#1F1F1F]')
                                : 'border-[#E5E5E3] bg-[#F7F7F5]/50 text-[#1F1F1F] hover:border-[#B5B5B0] hover:bg-[#EFEFEC] active:bg-[#E4E4DF]'
                            )}
                          >
                            {checked ? (
                              <CheckSquare className="mt-0.5 size-4 shrink-0 text-[#228564]" />
                            ) : (
                              <Square className="mt-0.5 size-4 shrink-0 text-[#9B9B96]" />
                            )}
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              return null;
            })}

            <div className="space-y-1.5 border-t border-[#E5E5E3] pt-4">
              <Label htmlFor="step-notes" className="text-xs font-medium text-[#1F1F1F]">
                Notes
              </Label>
              <Textarea
                id="step-notes"
                rows={3}
                placeholder="Decisions, links, or open questions..."
                value={payload.notes ?? ''}
                onChange={(e) => handleNotesChange(e.target.value)}
                className="border-[#E5E5E3] bg-[#F7F7F5]/40 text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* Upgraded Dual Artifact Section: External Link AND File Upload */}
      <div className="mt-6 rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#1F1F1F]">
            <Paperclip className="size-4" />
            Artifacts
          </h3>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {/* External Link Input */}
          <div className="space-y-1.5 rounded-lg border border-[#E5E5E3] bg-[#F7F7F5]/50 p-3.5">
            <Label htmlFor="artifact-external-url" className="flex items-center gap-1.5 text-xs font-medium text-[#1F1F1F]">
              <Link2 className="size-3.5" />
              Link
            </Label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Input
                  id="artifact-external-url"
                  type="url"
                  placeholder="https://..."
                  value={stepRecord.artifact_url ?? ''}
                  onChange={(e) => handleArtifactUrlChange(e.target.value)}
                  className="h-8 border-[#E5E5E3] bg-[#FFFFFF] pr-8 font-mono text-xs"
                />
                {stepRecord.artifact_url && (
                  <button
                    type="button"
                    onClick={() => handleArtifactUrlChange('')}
                    aria-label="Clear artifact URL"
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-[#6B6B68] hover:bg-[#EAEAE6] hover:text-[#1F1F1F] active:bg-[#D8D8D2]"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
              {stepRecord.artifact_url && (
                <a
                  href={stepRecord.artifact_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-[#D4D4D0] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1F1F1F] shadow-2xs transition-all hover:border-[#A3A39E] hover:bg-[#EAEAE6] active:scale-[0.96] active:border-[#787872] active:bg-[#D8D8D2]"
                >
                  Open
                  <ExternalLink className="size-3" />
                </a>
              )}
            </div>
          </div>

          {/* Direct File Upload */}
          <div className="space-y-1.5 rounded-lg border border-[#E5E5E3] bg-[#F7F7F5]/50 p-3.5">
            <Label className="flex items-center gap-1.5 text-xs font-medium text-[#1F1F1F]">
              <FileUp className="size-3.5" />
              Upload
            </Label>
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#D4D4D0] bg-[#FFFFFF] px-3 text-xs font-medium text-[#1F1F1F] shadow-2xs transition-all hover:border-[#A3A39E] hover:bg-[#EAEAE6] active:scale-[0.96] active:border-[#787872] active:bg-[#D8D8D2]">
                {uploadingFile ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <FileUp className="size-3.5" />
                )}
                <span>{uploadingFile ? 'Uploading...' : 'Choose File'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf"
                  onChange={handleArtifactUpload}
                  disabled={uploadingFile}
                  className="sr-only"
                />
              </label>
              <span className="text-[11px] text-[#6B6B68]">
                PDF, PNG, JPG, SVG · max 10 MB
              </span>
            </div>
          </div>
        </div>

        {/* Uploaded File Preview / Download Card */}
        {uploadedArtifact && (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-[#E5E5E3] bg-[#F7F7F5]/40 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              {isUploadedImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={uploadedArtifact.url}
                  alt={uploadedArtifact.name}
                  className="size-12 shrink-0 rounded-md border border-[#E5E5E3] bg-[#FFFFFF] object-cover"
                />
              ) : (
                <div className="flex size-12 shrink-0 items-center justify-center rounded-md border border-[#E5E5E3] bg-[#FFFFFF] text-[#1F1F1F]">
                  <FileText className="size-5" />
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#1F1F1F]">
                  {uploadedArtifact.name}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[#6B6B68]">
                  {formatFileSize(uploadedArtifact.size)} · {uploadedArtifact.mimeType}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <a
                href={uploadedArtifact.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#D4D4D0] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1F1F1F] shadow-2xs transition-all hover:border-[#A3A39E] hover:bg-[#EAEAE6] active:scale-[0.96] active:border-[#787872] active:bg-[#D8D8D2]"
              >
                <Download className="size-3.5" />
                Open
              </a>
              <button
                type="button"
                disabled={removingFile}
                onClick={handleRemoveUploadedFile}
                aria-label="Remove uploaded file"
                className="inline-flex h-8 items-center rounded-md border border-[#D4D4D0] bg-[#FFFFFF] px-2 text-xs text-[#6B6B68] shadow-2xs transition-all hover:border-[#C84A4A] hover:bg-[#C84A4A] hover:text-white active:bg-[#AD3D3D] disabled:opacity-50"
              >
                {removingFile ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <X className="size-3.5" />
                )}
              </button>
            </div>
          </div>
        )}

        {uploadError && (
          <p className="mt-2 text-xs text-[#C84A4A]">{uploadError}</p>
        )}
      </div>

      {/* Gating Feedback */}
      {gatingError && (
        <div className={cn('mt-5 flex items-start gap-2.5 rounded-xl p-4 text-xs', MATTE_BANNER.warning)}>
          <Lock className="mt-0.5 size-4 shrink-0 text-white" />
          <div>
            <p className="font-semibold">Required in Full SE Mode</p>
            <p className="mt-0.5">{gatingError}</p>
          </div>
        </div>
      )}

      {/* Footer Navigation & Primary CTA */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E3] pt-5">
        <Button
          type="button"
          variant="outline"
          disabled={!previousStep}
          onClick={() => previousStep && onNavigateStep(previousStep.key)}
          className="h-9 text-xs"
        >
          <ArrowLeft className="size-3.5" />
          Previous
        </Button>

        <Button
          type="button"
          onClick={handleSaveAndContinue}
          className="h-9 bg-[#3574C8] px-4 text-xs text-white shadow-xs hover:bg-[#2B62AE] active:bg-[#245396]"
        >
          {nextStep ? (
            <>
              Save &amp; Next ({nextStep.code})
              {saveState === 'saving' ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <ArrowRight className="size-3.5" />
              )}
            </>
          ) : (
            <>
              Complete Project
              {saveState === 'saving' ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="size-3.5" />
              )}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
