'use client';

import { Globe2, ShieldAlert } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { MATTE_BADGE } from '@/lib/ui/tones';
import type {
  FeasibilityAreaKey,
  FeasibilityStatus,
  SteepleDimensionKey,
  SteepleFeasibilityPayload,
  SteepleStatus,
} from '@/types/database';

interface SteepleFeasibilityToolProps {
  value: SteepleFeasibilityPayload | undefined;
  onChange: (next: SteepleFeasibilityPayload) => void;
}

const STEEPLE_DIMENSIONS: {
  key: SteepleDimensionKey;
  code: string;
  label: string;
  prompt: string;
}[] = [
  {
    key: 'social',
    code: 'S',
    label: 'Social',
    prompt: 'User habits, cultural fit, accessibility...',
  },
  {
    key: 'technological',
    code: 'T',
    label: 'Technological',
    prompt: 'Stack maturity, APIs, tech debt...',
  },
  {
    key: 'economic',
    code: 'E',
    label: 'Economic',
    prompt: 'Budget, pricing, hosting costs...',
  },
  {
    key: 'environmental',
    code: 'E',
    label: 'Environmental',
    prompt: 'Compute efficiency, energy footprint...',
  },
  {
    key: 'political',
    code: 'P',
    label: 'Political',
    prompt: 'Policies, vendor lock-in, data residency...',
  },
  {
    key: 'legal',
    code: 'L',
    label: 'Legal',
    prompt: 'Data privacy, licensing, terms...',
  },
  {
    key: 'ethical',
    code: 'E',
    label: 'Ethical',
    prompt: 'Consent, fairness, no dark patterns...',
  },
];

const FEASIBILITY_AREAS: {
  key: FeasibilityAreaKey;
  label: string;
  description: string;
}[] = [
  {
    key: 'operational',
    label: 'Operational',
    description: 'Solves workflow pain; users will adopt it.',
  },
  {
    key: 'technical',
    label: 'Technical',
    description: 'Stack, APIs, and team skills are proven.',
  },
  {
    key: 'resource',
    label: 'Resource',
    description: 'Time, cloud credits, and tools are available.',
  },
  {
    key: 'schedule',
    label: 'Schedule',
    description: 'Milestones fit the target deadline.',
  },
  {
    key: 'legal',
    label: 'Legal',
    description: 'Licensing, IP, and privacy rules are cleared.',
  },
  {
    key: 'economic',
    label: 'Economic',
    description: 'Benefits justify build and operating costs.',
  },
];

const STEEPLE_STATUS_OPTIONS: {
  value: SteepleStatus;
  label: string;
  activeClass: string;
}[] = [
  {
    value: 'favorable',
    label: 'Favorable',
    activeClass: MATTE_BADGE.emerald,
  },
  {
    value: 'monitor',
    label: 'Monitor',
    activeClass: MATTE_BADGE.amber,
  },
  {
    value: 'risk',
    label: 'Risk',
    activeClass: MATTE_BADGE.red,
  },
];

const FEASIBILITY_STATUS_OPTIONS: {
  value: FeasibilityStatus;
  label: string;
  activeClass: string;
}[] = [
  {
    value: 'feasible',
    label: 'Feasible',
    activeClass: MATTE_BADGE.emerald,
  },
  {
    value: 'at_risk',
    label: 'At Risk',
    activeClass: MATTE_BADGE.amber,
  },
  {
    value: 'not_feasible',
    label: 'Not Feasible',
    activeClass: MATTE_BADGE.red,
  },
];

function normalizePayload(value: SteepleFeasibilityPayload | undefined): SteepleFeasibilityPayload {
  return {
    steeple: {
      social: value?.steeple?.social ?? { notes: '', status: 'favorable' },
      technological: value?.steeple?.technological ?? { notes: '', status: 'favorable' },
      economic: value?.steeple?.economic ?? { notes: '', status: 'monitor' },
      environmental: value?.steeple?.environmental ?? { notes: '', status: 'favorable' },
      political: value?.steeple?.political ?? { notes: '', status: 'favorable' },
      legal: value?.steeple?.legal ?? { notes: '', status: 'monitor' },
      ethical: value?.steeple?.ethical ?? { notes: '', status: 'favorable' },
    },
    feasibility: {
      operational: value?.feasibility?.operational ?? { status: 'feasible', notes: '' },
      technical: value?.feasibility?.technical ?? { status: 'feasible', notes: '' },
      resource: value?.feasibility?.resource ?? { status: 'feasible', notes: '' },
      schedule: value?.feasibility?.schedule ?? { status: 'feasible', notes: '' },
      legal: value?.feasibility?.legal ?? { status: 'feasible', notes: '' },
      economic: value?.feasibility?.economic ?? { status: 'feasible', notes: '' },
    },
  };
}

export function SteepleFeasibilityTool({ value, onChange }: SteepleFeasibilityToolProps) {
  const data = normalizePayload(value);

  const feasibleCount = FEASIBILITY_AREAS.filter(
    (area) => data.feasibility[area.key].status === 'feasible'
  ).length;
  const riskCount = STEEPLE_DIMENSIONS.filter(
    (dim) => data.steeple[dim.key].status === 'risk'
  ).length;

  function updateSteeple(
    key: SteepleDimensionKey,
    patch: Partial<{ notes: string; status: SteepleStatus }>
  ) {
    onChange({
      ...data,
      steeple: {
        ...data.steeple,
        [key]: {
          ...data.steeple[key],
          ...patch,
        },
      },
    });
  }

  function updateFeasibility(
    key: FeasibilityAreaKey,
    patch: Partial<{ status: FeasibilityStatus; notes: string }>
  ) {
    onChange({
      ...data,
      feasibility: {
        ...data.feasibility,
        [key]: {
          ...data.feasibility[key],
          ...patch,
        },
      },
    });
  }

  return (
    <div className="space-y-6">
      {/* 1. 7-Point STEEPLE Analysis */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Globe2 className="size-4" />
            1. STEEPLE Analysis
          </h3>
          <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] tabular-nums">
            {riskCount} Risk
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {STEEPLE_DIMENSIONS.map((dim) => {
            const entry = data.steeple[dim.key];
            return (
              <div
                key={dim.key}
                className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/50 p-3.5"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded border border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-[10px] font-semibold text-[var(--text-primary)]">
                      {dim.code}
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-primary)]">{dim.label}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    {STEEPLE_STATUS_OPTIONS.map((opt) => {
                      const active = entry.status === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => updateSteeple(dim.key, { status: opt.value })}
                          className={cn(
                            'rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors',
                            active
                              ? opt.activeClass
                              : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Textarea
                  rows={2}
                  placeholder={dim.prompt}
                  value={entry.notes}
                  onChange={(e) => updateSteeple(dim.key, { notes: e.target.value })}
                  className="border-[var(--border-default)] bg-[var(--bg-surface)] text-xs"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. 6-Area Feasibility Checklist */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <ShieldAlert className="size-4" />
            2. Feasibility (6 Areas)
          </h3>
          <span className={cn('rounded-full border px-2.5 py-0.5 text-[11px] font-medium tabular-nums', MATTE_BADGE.emerald)}>
            {feasibleCount} / 6 Feasible
          </span>
        </div>

        <div className="space-y-3">
          {FEASIBILITY_AREAS.map((area) => {
            const entry = data.feasibility[area.key];
            return (
              <div
                key={area.key}
                className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{area.label}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{area.description}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {FEASIBILITY_STATUS_OPTIONS.map((opt) => {
                      const active = entry.status === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => updateFeasibility(area.key, { status: opt.value })}
                          className={cn(
                            'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                            active
                              ? opt.activeClass
                              : 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Input
                  value={entry.notes}
                  onChange={(e) => updateFeasibility(area.key, { notes: e.target.value })}
                  placeholder="Notes..."
                  className="mt-2.5 h-8 border-[var(--border-default)] bg-[var(--bg-subtle)]/50 text-xs"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
