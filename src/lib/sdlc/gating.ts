import { ALL_STEPS, SDLC_PHASES, type StepDefinition } from '@/lib/sdlc/phases';
import type { ProjectMode, ProjectStep, StepDataPayload, StepStatus } from '@/types/database';

export function isStepDoneForMode(status: StepStatus | undefined, mode: ProjectMode): boolean {
  if (!status) return false;
  if (mode === 'solo') {
    return status === 'completed' || status === 'skipped';
  }
  return status === 'completed';
}

export function isPhaseUnlocked(
  phaseNumber: number,
  mode: ProjectMode,
  stepsByKey: Record<string, ProjectStep>
): boolean {
  if (mode === 'solo' || phaseNumber <= 0) {
    return true;
  }

  for (let prevPhase = 0; prevPhase < phaseNumber; prevPhase += 1) {
    const phaseDef = SDLC_PHASES.find((p) => p.number === prevPhase);
    if (!phaseDef) continue;

    const allCompleted = phaseDef.steps.every(
      (step) => stepsByKey[step.key]?.status === 'completed'
    );
    if (!allCompleted) {
      return false;
    }
  }

  return true;
}

export function getBlockingPhaseNumber(
  phaseNumber: number,
  mode: ProjectMode,
  stepsByKey: Record<string, ProjectStep>
): number | null {
  if (mode === 'solo' || phaseNumber <= 0) return null;
  for (let prevPhase = 0; prevPhase < phaseNumber; prevPhase += 1) {
    const phaseDef = SDLC_PHASES.find((p) => p.number === prevPhase);
    if (!phaseDef) continue;
    const allCompleted = phaseDef.steps.every(
      (step) => stepsByKey[step.key]?.status === 'completed'
    );
    if (!allCompleted) return prevPhase;
  }
  return null;
}

export interface StepValidationResult {
  valid: boolean;
  reason?: string;
}

export interface StepLiveCounts {
  requirementsCount?: number;
  changeLogsCount?: number;
  wbsTasksCount?: number;
  testCasesCount?: number;
  defectsCount?: number;
}

export function validateStepForCompletion(
  stepDef: StepDefinition,
  mode: ProjectMode,
  dataPayload: StepDataPayload | undefined,
  artifactUrl: string | null | undefined,
  liveCounts?: StepLiveCounts
): StepValidationResult {
  if (mode === 'solo') {
    return { valid: true };
  }

  const hasArtifact = Boolean(
    (artifactUrl && artifactUrl.trim().length > 0) ||
      (dataPayload?.uploaded_artifact?.url && dataPayload.uploaded_artifact.url.trim().length > 0)
  );
  if (hasArtifact) {
    return { valid: true };
  }

  // Specialized Sprint 2 step validations
  if (stepDef.key === 'p1_driving_force') {
    const df = dataPayload?.drivingForce;
    const hasForce = Boolean(df?.drivingForce);
    const hasSwot = Boolean(
      df?.swot &&
        (df.swot.strengths.trim() ||
          df.swot.weaknesses.trim() ||
          df.swot.opportunities.trim() ||
          df.swot.threats.trim())
    );
    const hasCriteria = Boolean(df?.criteria?.some((c) => c.name.trim().length > 0));
    if (hasForce && (hasSwot || hasCriteria)) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires selecting a Driving Force and filling SWOT or Weighted Scoring criteria (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p1_steeple') {
    const sf = dataPayload?.steepleFeasibility;
    const steepleNotesCount = sf?.steeple
      ? Object.values(sf.steeple).filter((d) => d.notes.trim().length > 0).length
      : 0;
    const feasibilityReadyCount = sf?.feasibility
      ? Object.values(sf.feasibility).filter(
          (f) => f.notes.trim().length > 0 || f.status !== 'feasible'
        ).length
      : 0;

    if (steepleNotesCount >= 3 && feasibilityReadyCount >= 1) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires notes on at least 3 STEEPLE dimensions and a 6-Area Feasibility assessment (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p1_feasibility') {
    const cb = dataPayload?.costBenefit;
    const hasNumbers = Boolean(
      cb &&
        ([...cb.inflows, ...cb.outflows].some((row) =>
          row.years.some((val) => Number(val) > 0)
        ))
    );
    if (hasNumbers) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires entering Cash Inflows/Outflows in the 5-Year Cost-Benefit Calculator (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p2_stakeholders_survey') {
    const ss = dataPayload?.stakeholdersSurvey;
    const hasStakeholder = Boolean(
      ss?.stakeholders?.some((s) => s.nameRole.trim().length > 0)
    );
    const hasSurvey = Boolean(
      ss?.ratingItems?.some((item) => item.feature.trim().length > 0)
    );
    if (hasStakeholder || hasSurvey) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires adding at least 1 Stakeholder or Survey Rating item (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p2_ur_fr_mapping') {
    if ((liveCounts?.requirementsCount ?? 0) > 0) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires logging at least 1 requirement in the UR → FR / NFR table (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p2_rdm_changelog') {
    const completedRdm = dataPayload?.rdmChecklist?.completedSteps?.length ?? 0;
    if (completedRdm > 0 || (liveCounts?.changeLogsCount ?? 0) > 0) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires checking at least 1 RDM checklist step or logging a Change Log entry (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p2_analysis_models') {
    const am = dataPayload?.analysisModels;
    const hasUseCases = Boolean(am?.useCases?.some((u) => u.name.trim().length > 0));
    const hasDict = Boolean(am?.dataDictionary?.some((d) => d.fieldName.trim().length > 0));
    if (hasUseCases || hasDict) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires adding at least 1 Use Case or Data Dictionary field (or attaching an artifact).',
    };
  }

  // Specialized Sprint 3 step validations (Phases 3–5)
  if (stepDef.key === 'p3_scope_statement') {
    const ss = dataPayload?.scopeStatement;
    const hasDesc = Boolean(ss?.description?.trim());
    const hasItems = Boolean(
      ss?.acceptanceCriteria?.some((a) => a.text.trim().length > 0) ||
        ss?.deliverables?.some((d) => d.text.trim().length > 0)
    );
    if (hasDesc && hasItems) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires a Scope Description and at least 1 Acceptance Criterion or Deliverable (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p3_fpa_effort') {
    const fpa = dataPayload?.fpaEstimator;
    const hasCounts = Boolean(
      fpa?.rows?.some(
        (r) =>
          (Number(r.optimistic) || 0) > 0 ||
          (Number(r.likely) || 0) > 0 ||
          (Number(r.pessimistic) || 0) > 0
      )
    );
    if (hasCounts) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires entering Function Point counts in the FPA Estimator (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p3_wbs_gantt') {
    if ((liveCounts?.wbsTasksCount ?? 0) > 0) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires creating at least 1 WBS task in the WBS & Gantt Schedule (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p4_data_design') {
    const dd = dataPayload?.dataDesign;
    const checkedForms = dd?.normalForms
      ? Object.values(dd.normalForms).filter(Boolean).length
      : 0;
    if (dd?.databaseType && (checkedForms > 0 || Boolean(dd.erdNotes?.trim()))) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires selecting a database type and checking normalization forms or adding ERD notes (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p4_architecture') {
    const arch = dataPayload?.architectureDesign;
    if (arch?.softwarePattern && arch?.systemArchitecture) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires selecting both a Software Architecture and System Architecture pattern (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p4_uiux_audit') {
    const audit = dataPayload?.uiUxAudit;
    const checkedCount = audit?.checks
      ? Object.values(audit.checks).filter(Boolean).length
      : 0;
    if (checkedCount >= 3) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires verifying at least 3 ISO/Laws of UX audit items (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p4_component_design') {
    const cd = dataPayload?.componentDesign;
    if (
      (cd?.patterns?.length ?? 0) > 0 ||
      Boolean(cd?.reviewNotes?.trim())
    ) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires tagging at least 1 Design Pattern or documenting cohesion/coupling review notes (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p5_agile_board') {
    if ((liveCounts?.wbsTasksCount ?? 0) > 0) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires at least 1 User Story / WBS task on the Kanban board (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p5_defensive_cicd') {
    const dc = dataPayload?.defensiveCicd;
    const checkedCount = dc?.checks
      ? Object.values(dc.checks).filter(Boolean).length
      : 0;
    if (checkedCount >= 3) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires verifying at least 3 Defensive Programming / CI/CD checklist items (or attaching an artifact).',
    };
  }

  // Specialized Sprint 4 step validations (Phases 6–8)
  if (stepDef.key === 'p6_test_plan') {
    if ((liveCounts?.testCasesCount ?? 0) > 0) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires creating at least 1 Test Case in the Test Case Manager (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p6_rtm') {
    const cycles = dataPayload?.testExecution?.cycles ?? [];
    const hasProgress = cycles.some((c) => c.status !== 'not_started');
    if (hasProgress) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires updating at least 1 Test Execution Cycle status (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p6_defects_rpn') {
    if (
      (liveCounts?.defectsCount ?? 0) > 0 ||
      Boolean(dataPayload?.defectMeta?.zeroDefectsConfirmed)
    ) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires logging defects or confirming Zero Open Defects QA Sign-Off (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p7_rollout_docs') {
    const rd = dataPayload?.rolloutDocs;
    const sysChecked = rd?.systemDocs
      ? Object.values(rd.systemDocs).filter(Boolean).length
      : 0;
    const usrChecked = rd?.userDocs
      ? Object.values(rd.userDocs).filter(Boolean).length
      : 0;
    if (rd?.strategy && sysChecked + usrChecked >= 2) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires selecting a Rollout Strategy and checking at least 2 System/User documentation items (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p7_pitch_closure') {
    const slides = dataPayload?.pitchDeck?.slides ?? [];
    const filledSlides = slides.filter((s) => s.content.trim().length > 0).length;
    if (filledSlides >= 3) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires filling at least 3 slides in the 7-Slide Pitch Deck Builder (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p7_closure') {
    const cl = dataPayload?.closurePostmortem;
    const checkedCount = cl?.checklist
      ? Object.values(cl.checklist).filter(Boolean).length
      : 0;
    const hasPostmortem = Boolean(
      cl?.wentWell?.trim() || cl?.didntGoWell?.trim() || cl?.keyTakeaways?.trim()
    );
    if (checkedCount >= 2 || hasPostmortem) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires checking at least 2 Closure items or filling Postmortem lessons learned (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p8_changelog_monitoring') {
    const mt = dataPayload?.maintenance;
    const hasRelease = Boolean(
      mt?.releases?.some((r) => r.version.trim() && r.summary.trim())
    );
    const hasMonitoring = Boolean(
      mt?.monitoring &&
        Object.values(mt.monitoring).some((url) => url.trim().length > 0)
    );
    if (hasRelease || hasMonitoring) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires logging a release version or adding a production monitoring URL (or attaching an artifact).',
    };
  }

  if (stepDef.key === 'p8_v2_backlog') {
    const items = dataPayload?.v2Backlog?.items ?? [];
    if (items.some((i) => i.title.trim().length > 0)) {
      return { valid: true };
    }
    return {
      valid: false,
      reason:
        'Full SE Standard Mode requires adding at least 1 v2.0 backlog item (or attaching an artifact).',
    };
  }

  const fields = dataPayload?.fields ?? {};
  const requiredFields = stepDef.fields.filter((f) => f.required);

  if (requiredFields.length === 0) {
    const hasNotes = Boolean(dataPayload?.notes?.trim());
    return hasNotes
      ? { valid: true }
      : {
          valid: false,
          reason:
            'Full SE Standard Mode requires adding working notes or attaching an Artifact URL/file before completing this step.',
        };
  }

  const missingLabels: string[] = [];
  for (const field of requiredFields) {
    const value = fields[field.key];
    if (field.type === 'checklist') {
      if (!Array.isArray(value) || value.length === 0) {
        missingLabels.push(field.label);
      }
    } else if (typeof value !== 'string' || value.trim().length === 0) {
      missingLabels.push(field.label);
    }
  }

  if (missingLabels.length === 0) {
    return { valid: true };
  }

  return {
    valid: false,
    reason: `Full SE Standard Mode requires either attaching a deliverable artifact or completing: ${missingLabels.join(', ')}.`,
  };
}

export interface ProjectProgressSummary {
  completedCount: number;
  totalCount: number;
  percentage: number;
  nextStepKey: string;
  highestUnlockedPhase: number;
  computedCurrentPhase: number;
}

export function computeProjectProgress(
  steps: ProjectStep[],
  mode: ProjectMode
): ProjectProgressSummary {
  const stepsByKey: Record<string, ProjectStep> = {};
  for (const step of steps) {
    stepsByKey[step.step_key] = step;
  }

  const totalCount = ALL_STEPS.length;
  let completedCount = 0;
  let nextStepKey = ALL_STEPS[0]?.key ?? 'p0_identity';
  let foundNext = false;

  for (const stepDef of ALL_STEPS) {
    const record = stepsByKey[stepDef.key];
    const done = isStepDoneForMode(record?.status, mode);
    if (done) {
      completedCount += 1;
    } else if (!foundNext) {
      nextStepKey = stepDef.key;
      foundNext = true;
    }
  }

  if (!foundNext && ALL_STEPS.length > 0) {
    nextStepKey = ALL_STEPS[ALL_STEPS.length - 1].key;
  }

  let highestUnlockedPhase = 0;
  for (const phase of SDLC_PHASES) {
    if (isPhaseUnlocked(phase.number, mode, stepsByKey)) {
      highestUnlockedPhase = phase.number;
    } else {
      break;
    }
  }

  const nextStepDef = ALL_STEPS.find((s) => s.key === nextStepKey);
  const computedCurrentPhase = nextStepDef ? nextStepDef.phaseNumber : 8;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return {
    completedCount,
    totalCount,
    percentage,
    nextStepKey,
    highestUnlockedPhase,
    computedCurrentPhase,
  };
}

export function computePhaseProgress(
  phaseNumber: number,
  stepsByKey: Record<string, ProjectStep>,
  mode: ProjectMode
): { done: number; total: number; isComplete: boolean } {
  const phase = SDLC_PHASES.find((p) => p.number === phaseNumber);
  if (!phase) return { done: 0, total: 0, isComplete: false };

  const total = phase.steps.length;
  const done = phase.steps.filter((step) =>
    isStepDoneForMode(stepsByKey[step.key]?.status, mode)
  ).length;

  return {
    done,
    total,
    isComplete: total > 0 && done === total,
  };
}
