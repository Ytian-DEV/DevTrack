'use client';

import { memo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Lock,
  ShieldCheck,
  SkipForward,
} from 'lucide-react';
import {
  computePhaseProgress,
  getBlockingPhaseNumber,
  isPhaseUnlocked,
  type StepStatusRecord,
} from '@/lib/sdlc/gating';
import {
  QUALITY_ETHICS_CHECKS,
  QUALITY_ISO_ATTRIBUTES,
  SDLC_PHASES,
} from '@/lib/sdlc/phases';
import { cn } from '@/lib/utils';
import { MATTE_BANNER } from '@/lib/ui/tones';
import type { ProjectMode, QualityCompassState, StepStatus } from '@/types/database';

interface PhaseSidebarProps {
  mode: ProjectMode;
  activeStepKey: string;
  stepsByKey: Record<string, StepStatusRecord>;
  compass: QualityCompassState;
  onSelectStep: (stepKey: string) => void;
  onOpenCompass: () => void;
}

function StepStatusIcon({ status }: { status: StepStatus | undefined }) {
  switch (status) {
    case 'completed':
      return <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />;
    case 'in_progress':
      return <Clock className="size-3.5 shrink-0 text-amber-600" />;
    case 'skipped':
      return <SkipForward className="size-3.5 shrink-0 text-[#9B9B96]" />;
    default:
      return <Circle className="size-3.5 shrink-0 text-[#B5B5B0]" />;
  }
}

export const PhaseSidebar = memo(function PhaseSidebar({
  mode,
  activeStepKey,
  stepsByKey,
  compass,
  onSelectStep,
  onOpenCompass,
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

  const totalCompass = QUALITY_ISO_ATTRIBUTES.length + QUALITY_ETHICS_CHECKS.length;
  const checkedCompass =
    QUALITY_ISO_ATTRIBUTES.filter((i) => compass.isoAttributes?.[i.id]).length +
    QUALITY_ETHICS_CHECKS.filter((i) => compass.ethicsChecks?.[i.id]).length;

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
    <aside className="flex h-full flex-col border-r border-[#E4E4DF] bg-[#F3F3EF]">
      <div className="border-b border-[#E4E4DF] px-4 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6B68]">
          Phases 0–8
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 py-3">
        {lockNotice && (
          <div className={cn('mb-3 rounded-lg p-2.5 text-[11px] leading-snug', MATTE_BANNER.warning)}>
            <div className="flex items-start gap-1.5">
              <Lock className="mt-0.5 size-3.5 shrink-0 text-white" />
              <span>{lockNotice}</span>
            </div>
          </div>
        )}

        <nav className="space-y-1">
          {SDLC_PHASES.map((phase) => {
            const unlocked = isPhaseUnlocked(phase.number, mode, stepsByKey);
            const phaseStats = computePhaseProgress(phase.number, stepsByKey, mode);
            const isActivePhase = phase.number === activePhaseNum;
            const isExpanded = Boolean(expandedPhases[phase.number] || isActivePhase);

            return (
              <div key={phase.number} className="rounded-lg">
                <button
                  type="button"
                  onClick={() => handlePhaseClick(phase.number)}
                  className={cn(
                    'group flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                    unlocked
                      ? isActivePhase
                        ? 'border border-[#E4E4DF] bg-[#FFFFFF] shadow-2xs'
                        : 'hover:bg-[#E9E9E4]'
                      : 'cursor-not-allowed opacity-60'
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex shrink-0 items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-opacity',
                        phase.badgeBg,
                        phase.badgeText,
                        phase.badgeBorder,
                        isActivePhase ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'
                      )}
                    >
                      {phase.code}
                    </span>
                    <span className="truncate text-xs font-medium text-[#1F1F1F]">
                      {phase.title}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="text-[11px] font-medium text-[#6B6B68] tabular-nums">
                      {phaseStats.done}/{phaseStats.total}
                    </span>
                    {!unlocked ? (
                      <Lock className="size-3 text-[#6B6B68]" />
                    ) : isExpanded ? (
                      <ChevronDown className="size-3.5 text-[#6B6B68]" />
                    ) : (
                      <ChevronRight className="size-3.5 text-[#6B6B68]" />
                    )}
                  </div>
                </button>

                {isExpanded && unlocked && (
                  <div className="mt-1 ml-3 space-y-0.5 border-l border-[#E5E5E3] pl-2.5">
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
                            'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors',
                            isCurrent
                              ? 'border-l-2 border-l-[#3574C8] bg-[#1F1F1F] font-medium text-white shadow-2xs'
                              : 'text-[#6B6B68] hover:bg-[#E9E9E4] hover:text-[#1F1F1F]'
                          )}
                        >
                          <StepStatusIcon status={stepRecord?.status} />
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
        </nav>
      </div>

      {/* Persistent Quality in Mind Compass Trigger */}
      <div className="border-t border-[#E4E4DF] p-3">
        <button
          type="button"
          onClick={onOpenCompass}
          className="w-full rounded-xl border border-[#E4E4DF] bg-[#FFFFFF] p-3 text-left shadow-2xs transition-all hover:border-[#228564]/60 hover:bg-[#FFFFFF] hover:shadow-xs"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-md bg-[#228564] text-white">
                <ShieldCheck className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#1F1F1F]">Quality Compass</p>
                <p className="text-[11px] text-[#6B6B68]">ISO 25010 &amp; Ethics</p>
              </div>
            </div>
            <span className="rounded-full border border-[#E4E4DF] bg-[#F6F6F3] px-2 py-0.5 text-[10px] font-medium text-[#1F1F1F] tabular-nums">
              {checkedCompass}/{totalCompass}
            </span>
          </div>
          <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-[#EAEAE5]">
            <div
              className="h-full rounded-full bg-[#228564] transition-all"
              style={{
                width: `${totalCompass > 0 ? Math.round((checkedCompass / totalCompass) * 100) : 0}%`,
              }}
            />
          </div>
        </button>
      </div>
    </aside>
  );
});
