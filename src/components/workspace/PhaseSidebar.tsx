'use client';

import { memo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Lock,
  SkipForward,
} from 'lucide-react';
import {
  computePhaseProgress,
  getBlockingPhaseNumber,
  isPhaseUnlocked,
  type StepStatusRecord,
} from '@/lib/sdlc/gating';
import { SDLC_PHASES } from '@/lib/sdlc/phases';
import { MATTE_BANNER } from '@/lib/ui/tones';
import { cn } from '@/lib/utils';
import type { ProjectMode, StepStatus } from '@/types/database';

interface PhaseSidebarProps {
  mode: ProjectMode;
  activeStepKey: string;
  stepsByKey: Record<string, StepStatusRecord>;
  onSelectStep: (stepKey: string) => void;
}

function StepStatusIcon({
  status,
  isCurrent,
}: {
  status: StepStatus | undefined;
  isCurrent: boolean;
}) {
  if (isCurrent) {
    return status === 'completed' ? (
      <CheckCircle2 className="size-3.5 shrink-0 text-current" />
    ) : (
      <Clock className="size-3.5 shrink-0 text-current opacity-85" />
    );
  }

  switch (status) {
    case 'completed':
      return <CheckCircle2 className="size-3.5 shrink-0 text-[var(--status-success)]" />;
    case 'in_progress':
      return <Clock className="size-3.5 shrink-0 text-[var(--status-warning)]" />;
    case 'skipped':
      return <SkipForward className="size-3.5 shrink-0 text-[var(--text-secondary)]" />;
    default:
      return <Circle className="size-3.5 shrink-0 text-[var(--text-secondary)] opacity-60" />;
  }
}

const PHASE_COLUMNS = [
  SDLC_PHASES.slice(0, 3),
  SDLC_PHASES.slice(3, 6),
  SDLC_PHASES.slice(6, 9),
];

export const PhaseSidebar = memo(function PhaseSidebar({
  mode,
  activeStepKey,
  stepsByKey,
  onSelectStep,
}: PhaseSidebarProps) {
  const activePhaseNum =
    SDLC_PHASES.find((p) => p.steps.some((s) => s.key === activeStepKey))?.number ?? 0;

  const [expandedPhases, setExpandedPhases] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {};
    for (const p of SDLC_PHASES) {
      initial[p.number] = p.number === activePhaseNum;
    }
    return initial;
  });

  const [lockNotice, setLockNotice] = useState<string | null>(null);

  function handlePhaseClick(phaseNumber: number) {
    const unlocked = isPhaseUnlocked(phaseNumber, mode, stepsByKey);
    if (!unlocked) {
      const blockingPhase = getBlockingPhaseNumber(phaseNumber, mode, stepsByKey);
      setLockNotice(
        `Complete Phase ${blockingPhase ?? phaseNumber - 1} to unlock Phase ${phaseNumber}.`
      );
      return;
    }

    setLockNotice(null);
    setExpandedPhases((prev) => ({
      ...prev,
      [phaseNumber]: !prev[phaseNumber],
    }));
  }

  return (
    <section
      aria-label="Project phases"
      className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[20px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
        <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
          Project phases
        </h2>
        <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-secondary)]">
          Phases 0–8
        </span>
      </div>

      {lockNotice && (
        <div className={cn('mb-4 rounded-[12px] p-3 text-xs leading-snug', MATTE_BANNER.warning)}>
          <div className="flex items-start gap-2">
            <Lock className="mt-0.5 size-3.5 shrink-0" />
            <span>{lockNotice}</span>
          </div>
        </div>
      )}

      <nav className="grid gap-4 md:grid-cols-3">
        {PHASE_COLUMNS.map((group, colIdx) => (
          <div key={colIdx} className="space-y-1.5">
            {group.map((phase) => {
              const unlocked = isPhaseUnlocked(phase.number, mode, stepsByKey);
              const phaseStats = computePhaseProgress(phase.number, stepsByKey, mode);
              const isActivePhase = phase.number === activePhaseNum;
              const isExpanded = Boolean(expandedPhases[phase.number] || isActivePhase);

              return (
                <div
                  key={phase.number}
                  className="rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1.5"
                >
                  <button
                    type="button"
                    onClick={() => handlePhaseClick(phase.number)}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 text-left transition-colors',
                      unlocked
                        ? isActivePhase
                          ? 'bg-[var(--bg-subtle)]'
                          : 'hover:bg-[var(--bg-subtle)]/60'
                        : 'cursor-not-allowed opacity-55'
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={cn(
                          'flex size-[24px] shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold',
                          isActivePhase
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                        )}
                      >
                        {phase.code}
                      </span>
                      <span className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                        {phase.title}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                        {phaseStats.done}/{phaseStats.total}
                      </span>
                      {!unlocked ? (
                        <Lock className="size-3 text-[var(--text-secondary)]" />
                      ) : isExpanded ? (
                        <ChevronDown className="size-3.5 text-[var(--text-secondary)]" />
                      ) : (
                        <ChevronRight className="size-3.5 text-[var(--text-secondary)]" />
                      )}
                    </div>
                  </button>

                  {isExpanded && unlocked && (
                    <div className="mt-1 space-y-0.5 border-t border-[var(--border-default)] pt-1.5">
                      {phase.steps.map((step) => {
                        const stepRecord = stepsByKey[step.key];
                        const isCurrent = step.key === activeStepKey;
                        return (
                          <button
                            key={step.key}
                            type="button"
                            onClick={() => {
                              setLockNotice(null);
                              onSelectStep(step.key);
                            }}
                            className={cn(
                              'flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-[12px] transition-colors',
                              isCurrent
                                ? 'bg-[var(--accent-primary)] font-semibold text-[var(--accent-on-primary)]'
                                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                            )}
                          >
                            <StepStatusIcon status={stepRecord?.status} isCurrent={isCurrent} />
                            <span className="font-mono text-[10px] opacity-80">{step.code}</span>
                            <span className="truncate">{step.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>
    </section>
  );
});
