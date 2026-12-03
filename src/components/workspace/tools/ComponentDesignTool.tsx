'use client';

import { CheckSquare, Component, Puzzle, Square } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { ComponentDesignPayload } from '@/types/database';

interface ComponentDesignToolProps {
  value: ComponentDesignPayload | undefined;
  onChange: (next: ComponentDesignPayload) => void;
}

const PATTERN_GROUPS: {
  category: string;
  badgeClass: string;
  patterns: string[];
}[] = [
  {
    category: 'Creational',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-700',
    patterns: ['Singleton', 'Factory Method', 'Abstract Factory', 'Builder', 'Prototype'],
  },
  {
    category: 'Structural',
    badgeClass: 'border-violet-200 bg-violet-50 text-violet-700',
    patterns: ['Adapter', 'Facade', 'Decorator', 'Proxy', 'Composite'],
  },
  {
    category: 'Behavioral',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    patterns: ['Observer', 'Strategy', 'Command', 'State', 'Chain of Responsibility', 'Template Method'],
  },
];

const COHESION_COUPLING_CHECKS = [
  {
    id: 'high_cohesion',
    label: 'High Functional Cohesion — Each module/component owns one clear responsibility.',
  },
  {
    id: 'low_coupling',
    label: 'Low Coupling — Components interact via narrow, typed props/interfaces without hidden state.',
  },
  {
    id: 'dry_helpers',
    label: 'Pure Domain Helpers — Calculations (NPV, FPA, Gating) are isolated from UI components.',
  },
  {
    id: 'error_boundaries',
    label: 'Explicit Boundary Contracts — Null/error states handled cleanly at module edges.',
  },
];

export function ComponentDesignTool({ value, onChange }: ComponentDesignToolProps) {
  const data: ComponentDesignPayload = {
    patterns: value?.patterns ?? [],
    cohesionCouplingChecks: value?.cohesionCouplingChecks ?? [],
    reviewNotes: value?.reviewNotes ?? '',
  };

  function togglePattern(pattern: string) {
    const exists = data.patterns.includes(pattern);
    onChange({
      ...data,
      patterns: exists
        ? data.patterns.filter((p) => p !== pattern)
        : [...data.patterns, pattern],
    });
  }

  function toggleCheck(id: string) {
    const exists = data.cohesionCouplingChecks.includes(id);
    onChange({
      ...data,
      cohesionCouplingChecks: exists
        ? data.cohesionCouplingChecks.filter((c) => c !== id)
        : [...data.cohesionCouplingChecks, id],
    });
  }

  return (
    <div className="space-y-6">
      {/* 1. Design Patterns Tagger */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <Puzzle className="size-4" />
              1. Design Patterns Tagger (GoF)
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Select the Creational, Structural, and Behavioral patterns applied in your modules.
            </p>
          </div>
          <span className="rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-[11px] text-[#1F1F1F]">
            {data.patterns.length} selected
          </span>
        </div>

        <div className="space-y-4">
          {PATTERN_GROUPS.map((group) => (
            <div key={group.category} className="space-y-2">
              <span
                className={cn(
                  'inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold',
                  group.badgeClass
                )}
              >
                {group.category}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {group.patterns.map((pattern) => {
                  const active = data.patterns.includes(pattern);
                  return (
                    <button
                      key={pattern}
                      type="button"
                      onClick={() => togglePattern(pattern)}
                      className={cn(
                        'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                        active
                          ? 'border-[#1F1F1F] bg-[#1F1F1F] text-white'
                          : 'border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68] hover:border-[#C9C9C5] hover:text-[#1F1F1F]'
                      )}
                    >
                      {pattern}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Cohesion & Coupling Review */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Component className="size-4 text-[#1F1F1F]" />
          <h3 className="text-sm font-semibold text-[#1F1F1F]">
            2. Cohesion, Coupling &amp; Module Contracts
          </h3>
        </div>

        <div className="space-y-2">
          {COHESION_COUPLING_CHECKS.map((item) => {
            const checked = data.cohesionCouplingChecks.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleCheck(item.id)}
                className={cn(
                  'flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-xs transition-colors',
                  checked
                    ? 'border-emerald-200 bg-emerald-50/40'
                    : 'border-[#E5E5E3] bg-[#F7F7F5]/50 hover:bg-[#F7F7F5]'
                )}
              >
                {checked ? (
                  <CheckSquare className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                ) : (
                  <Square className="mt-0.5 size-4 shrink-0 text-[#9B9B96]" />
                )}
                <span className="text-[#1F1F1F]">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5 pt-2">
          <Label htmlFor="component-review" className="text-xs font-semibold text-[#1F1F1F]">
            Component Interface &amp; Pattern Justification Notes
          </Label>
          <Textarea
            id="component-review"
            rows={3}
            placeholder="e.g., Strategy pattern in gating.ts (Soft vs. Strict Gating); Facade pattern in supabase/server.ts & client.ts..."
            value={data.reviewNotes}
            onChange={(e) => onChange({ ...data, reviewNotes: e.target.value })}
            className="border-[#E5E5E3] text-xs"
          />
        </div>
      </div>
    </div>
  );
}
