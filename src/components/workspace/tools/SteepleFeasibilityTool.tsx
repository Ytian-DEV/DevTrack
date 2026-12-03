'use client';

import { Globe2, ShieldAlert } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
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
    prompt: 'User habits, cultural fit, demographics, accessibility expectations...',
  },
  {
    key: 'technological',
    code: 'T',
    label: 'Technological',
    prompt: 'Framework maturity, APIs, cloud ecosystem, technical debt risk...',
  },
  {
    key: 'economic',
    code: 'E',
    label: 'Economic',
    prompt: 'Budget constraints, pricing power, inflation or hosting cost shifts...',
  },
  {
    key: 'environmental',
    code: 'E',
    label: 'Environmental',
    prompt: 'Compute efficiency, serverless scaling, carbon/energy footprint...',
  },
  {
    key: 'political',
    code: 'P',
    label: 'Political',
    prompt: 'Institutional mandates, vendor geopolitics, regional cloud residency...',
  },
  {
    key: 'legal',
    code: 'L',
    label: 'Legal',
    prompt: 'Data Privacy Act / GDPR compliance, OSS licensing, Terms of Service...',
  },
  {
    key: 'ethical',
    code: 'E',
    label: 'Ethical',
    prompt: 'Informed consent, algorithmic fairness, zero dark patterns...',
  },
];

const FEASIBILITY_AREAS: {
  key: FeasibilityAreaKey;
  label: string;
  description: string;
}[] = [
  {
    key: 'operational',
    label: 'Operational Feasibility',
    description: 'Solves the core workflow pain and end-users will realistically adopt it.',
  },
  {
    key: 'technical',
    label: 'Technical Feasibility',
    description: 'Architecture, stack, third-party APIs, and team skills are proven.',
  },
  {
    key: 'resource',
    label: 'Resource Feasibility',
    description: 'Team bandwidth, cloud credits, hardware, and tooling are available.',
  },
  {
    key: 'schedule',
    label: 'Schedule Feasibility',
    description: 'Milestones fit comfortably within the semester or release deadline.',
  },
  {
    key: 'legal',
    label: 'Legal Feasibility',
    description: 'Licensing, IP ownership, and data privacy obligations are cleared.',
  },
  {
    key: 'economic',
    label: 'Economic Feasibility',
    description: 'Projected benefits justify development and ongoing maintenance costs.',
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
    activeClass: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  },
  {
    value: 'monitor',
    label: 'Monitor',
    activeClass: 'border-amber-300 bg-amber-50 text-amber-800',
  },
  {
    value: 'risk',
    label: 'Risk',
    activeClass: 'border-red-300 bg-red-50 text-red-700',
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
    activeClass: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  },
  {
    value: 'at_risk',
    label: 'At Risk',
    activeClass: 'border-amber-300 bg-amber-50 text-amber-800',
  },
  {
    value: 'not_feasible',
    label: 'Not Feasible',
    activeClass: 'border-red-300 bg-red-50 text-red-700',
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
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <Globe2 className="size-4" />
              1. 7-Point STEEPLE Analysis
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Evaluate macro-environmental forces and flag viability risks early.
            </p>
          </div>
          <span className="rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-[11px] text-[#1F1F1F]">
            {riskCount} High-Risk Flagged
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {STEEPLE_DIMENSIONS.map((dim) => {
            const entry = data.steeple[dim.key];
            return (
              <div
                key={dim.key}
                className="rounded-xl border border-[#E5E5E3] bg-[#F7F7F5]/50 p-3.5"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded border border-[#E5E5E3] bg-[#FFFFFF] font-mono text-[10px] font-semibold text-[#1F1F1F]">
                      {dim.code}
                    </span>
                    <span className="text-xs font-semibold text-[#1F1F1F]">{dim.label}</span>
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
                              : 'border-[#E5E5E3] bg-[#FFFFFF] text-[#6B6B68] hover:text-[#1F1F1F]'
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
                  className="border-[#E5E5E3] bg-[#FFFFFF] text-xs"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. 6-Area Feasibility Checklist */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <ShieldAlert className="size-4" />
              2. 6-Area Feasibility Assessment
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Toggle feasibility status and record rationale or mitigations for each area.
            </p>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700">
            {feasibleCount} / 6 Feasible
          </span>
        </div>

        <div className="space-y-3">
          {FEASIBILITY_AREAS.map((area) => {
            const entry = data.feasibility[area.key];
            return (
              <div
                key={area.key}
                className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-3.5"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#1F1F1F]">{area.label}</p>
                    <p className="text-[11px] text-[#6B6B68]">{area.description}</p>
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
                              : 'border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68] hover:text-[#1F1F1F]'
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
                  placeholder={`Notes or mitigation plan for ${area.label.toLowerCase()}...`}
                  className="mt-2.5 h-8 border-[#E5E5E3] bg-[#F7F7F5]/50 text-xs"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
