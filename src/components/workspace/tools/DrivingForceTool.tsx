'use client';

import { AlertTriangle, CheckCircle2, Plus, Scale, Target, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { nextClientId } from '@/lib/sdlc/id';
import { cn } from '@/lib/utils';
import type { DrivingForcePayload, DrivingForceType, WeightedCriterion } from '@/types/database';

interface DrivingForceToolProps {
  value: DrivingForcePayload | undefined;
  onChange: (next: DrivingForcePayload) => void;
}

const DEFAULT_DATA: DrivingForcePayload = {
  drivingForce: '',
  swot: {
    strengths: '',
    weaknesses: '',
    opportunities: '',
    threats: '',
  },
  criteria: [
    { id: 'crit-1', name: 'Business / User Value', weight: 40, score: 85 },
    { id: 'crit-2', name: 'Technical Feasibility', weight: 30, score: 80 },
    { id: 'crit-3', name: 'Cost & Schedule Fit', weight: 30, score: 75 },
  ],
};

const DRIVING_FORCES: {
  value: DrivingForceType;
  title: string;
  description: string;
}[] = [
  {
    value: 'problem',
    title: 'Resolve a Problem',
    description: 'Eliminate an existing workflow bottleneck, defect rate, or manual pain point.',
  },
  {
    value: 'directive',
    title: 'Conform to a Directive',
    description: 'Satisfy a regulatory, academic, security, or organizational policy mandate.',
  },
  {
    value: 'opportunity',
    title: 'Respond to an Opportunity',
    description: 'Capture a new market gap, automation leverage, or strategic capability.',
  },
];

const SWOT_QUADRANTS: {
  key: keyof DrivingForcePayload['swot'];
  label: string;
  tag: string;
  accent: string;
  placeholder: string;
}[] = [
  {
    key: 'strengths',
    label: 'Strengths',
    tag: 'Internal · Positive',
    accent: 'border-emerald-200 bg-emerald-50/40',
    placeholder: 'Core capabilities, domain expertise, reusable assets...',
  },
  {
    key: 'weaknesses',
    label: 'Weaknesses',
    tag: 'Internal · Negative',
    accent: 'border-amber-200 bg-amber-50/40',
    placeholder: 'Skill gaps, tight deadlines, limited budget or bandwidth...',
  },
  {
    key: 'opportunities',
    label: 'Opportunities',
    tag: 'External · Positive',
    accent: 'border-blue-200 bg-blue-50/40',
    placeholder: 'Growing demand, ecosystem APIs, underserved segments...',
  },
  {
    key: 'threats',
    label: 'Threats',
    tag: 'External · Negative',
    accent: 'border-rose-200 bg-rose-50/40',
    placeholder: 'Incumbent competitors, API pricing shifts, compliance risk...',
  },
];

export function DrivingForceTool({ value, onChange }: DrivingForceToolProps) {
  const data: DrivingForcePayload = {
    drivingForce: value?.drivingForce ?? DEFAULT_DATA.drivingForce,
    swot: {
      strengths: value?.swot?.strengths ?? '',
      weaknesses: value?.swot?.weaknesses ?? '',
      opportunities: value?.swot?.opportunities ?? '',
      threats: value?.swot?.threats ?? '',
    },
    criteria:
      value?.criteria && value.criteria.length > 0
        ? value.criteria
        : DEFAULT_DATA.criteria,
  };

  const totalWeight = data.criteria.reduce((sum, c) => sum + (Number(c.weight) || 0), 0);
  const weightedTotal = data.criteria.reduce(
    (sum, c) => sum + ((Number(c.weight) || 0) / 100) * (Number(c.score) || 0),
    0
  );

  function setForce(drivingForce: DrivingForceType) {
    onChange({ ...data, drivingForce });
  }

  function updateSwot(key: keyof DrivingForcePayload['swot'], text: string) {
    onChange({
      ...data,
      swot: {
        ...data.swot,
        [key]: text,
      },
    });
  }

  function updateCriterion(
    id: string,
    patch: Partial<Pick<WeightedCriterion, 'name' | 'weight' | 'score'>>
  ) {
    onChange({
      ...data,
      criteria: data.criteria.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  }

  function addCriterion() {
    onChange({
      ...data,
      criteria: [
        ...data.criteria,
        {
          id: nextClientId('crit'),
          name: '',
          weight: 0,
          score: 70,
        },
      ],
    });
  }

  function removeCriterion(id: string) {
    onChange({
      ...data,
      criteria: data.criteria.filter((c) => c.id !== id),
    });
  }

  return (
    <div className="space-y-6">
      {/* 1. Driving Force Selector */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-3 flex items-center gap-2">
          <Target className="size-4 text-[#1F1F1F]" />
          <h3 className="text-sm font-semibold text-[#1F1F1F]">1. Primary Driving Force</h3>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {DRIVING_FORCES.map((item) => {
            const active = data.drivingForce === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setForce(item.value)}
                className={cn(
                  'flex flex-col items-start rounded-xl border p-3.5 text-left transition-all',
                  active
                    ? 'border-[#1F1F1F] bg-[#F7F7F5] ring-1 ring-[#1F1F1F]'
                    : 'border-[#E5E5E3] bg-[#FFFFFF] hover:bg-[#F7F7F5]/60'
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#1F1F1F]">{item.title}</span>
                  <span
                    className={cn(
                      'size-3.5 rounded-full border flex items-center justify-center',
                      active ? 'border-[#1F1F1F] bg-[#1F1F1F]' : 'border-[#C9C9C5]'
                    )}
                  >
                    {active && <span className="size-1.5 rounded-full bg-white" />}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#6B6B68]">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. 4-Quadrant SWOT Matrix */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-[#1F1F1F]">2. SWOT Matrix</h3>
          <p className="text-xs text-[#6B6B68]">
            Analyze internal capabilities alongside external market &amp; environmental factors.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {SWOT_QUADRANTS.map((quad) => (
            <div
              key={quad.key}
              className={cn('rounded-xl border p-3.5', quad.accent)}
            >
              <div className="mb-2 flex items-center justify-between">
                <Label
                  htmlFor={`swot-${quad.key}`}
                  className="text-xs font-semibold text-[#1F1F1F]"
                >
                  {quad.label}
                </Label>
                <span className="font-mono text-[10px] text-[#6B6B68]">{quad.tag}</span>
              </div>
              <Textarea
                id={`swot-${quad.key}`}
                rows={4}
                placeholder={quad.placeholder}
                value={data.swot[quad.key]}
                onChange={(e) => updateSwot(quad.key, e.target.value)}
                className="border-[#E5E5E3] bg-[#FFFFFF] text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 3. Weighted Scoring Model */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <Scale className="size-4" />
              3. Weighted Scoring Model
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Assign criterion weights summing to 100% and score each criterion from 0 to 100.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium',
                totalWeight === 100
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              )}
            >
              {totalWeight === 100 ? (
                <CheckCircle2 className="size-3" />
              ) : (
                <AlertTriangle className="size-3" />
              )}
              Weights: {totalWeight}%
            </span>

            <span className="rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1F1F1F]">
              Total: {weightedTotal.toFixed(1)} / 100
            </span>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E5E5E3]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68]">
              <tr>
                <th className="px-3 py-2 font-medium">Criterion</th>
                <th className="w-28 px-3 py-2 font-medium">Weight (%)</th>
                <th className="w-28 px-3 py-2 font-medium">Score (0–100)</th>
                <th className="w-28 px-3 py-2 text-right font-medium">Weighted</th>
                <th className="w-10 px-2 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3]">
              {data.criteria.map((row) => {
                const weighted = ((Number(row.weight) || 0) / 100) * (Number(row.score) || 0);
                return (
                  <tr key={row.id} className="bg-[#FFFFFF]">
                    <td className="px-3 py-2">
                      <Input
                        value={row.name}
                        placeholder="e.g., Security & Compliance"
                        onChange={(e) => updateCriterion(row.id, { name: e.target.value })}
                        className="h-8 border-[#E5E5E3] text-xs"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={row.weight}
                        onChange={(e) =>
                          updateCriterion(row.id, {
                            weight: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                          })
                        }
                        className="h-8 border-[#E5E5E3] font-mono text-xs"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={row.score}
                        onChange={(e) =>
                          updateCriterion(row.id, {
                            score: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                          })
                        }
                        className="h-8 border-[#E5E5E3] font-mono text-xs"
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-medium text-[#1F1F1F]">
                      {weighted.toFixed(1)}
                    </td>
                    <td className="px-2 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => removeCriterion(row.id)}
                        aria-label="Remove criterion"
                        className="rounded p-1 text-[#9B9B96] hover:bg-[#F7F7F5] hover:text-red-600"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addCriterion}
            className="h-8 border-[#E5E5E3] text-xs"
          >
            <Plus className="size-3.5" />
            Add Criterion
          </Button>
          {totalWeight !== 100 && (
            <p className="text-[11px] text-amber-700">
              Adjust weights so the total equals 100% (currently {totalWeight}%).
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
