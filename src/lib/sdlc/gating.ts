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

export function validateStepForCompletion(
  stepDef: StepDefinition,
  mode: ProjectMode,
  dataPayload: StepDataPayload | undefined,
  artifactUrl: string | null | undefined
): StepValidationResult {
  if (mode === 'solo') {
    return { valid: true };
  }

  const hasArtifact = Boolean(artifactUrl && artifactUrl.trim().length > 0);
  if (hasArtifact) {
    return { valid: true };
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
