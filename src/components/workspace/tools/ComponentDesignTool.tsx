'use client';

import { CheckSquare, Component, Puzzle, Square } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { MATTE_BADGE, MATTE_CHECKED_CARD } from '@/lib/ui/tones';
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
    badgeClass: MATTE_BADGE.blue,
    patterns: ['Singleton', 'Factory Method', 'Abstract Factory', 'Builder', 'Prototype'],
  },
  {
    category: 'Structural',
    badgeClass: MATTE_BADGE.violet,
    patterns: ['Adapter', 'Facade', 'Decorator', 'Proxy', 'Composite'],
  },
  {
    category: 'Behavioral',
    badgeClass: MATTE_BADGE.emerald,
    patterns: ['Observer', 'Strategy', 'Command', 'State', 'Chain of Responsibility', 'Template Method'],
  },
];

const COHESION_COUPLING_CHECKS = [
  {
    id: 'high_cohesion',
    label: 'High Cohesion: one clear responsibility per module.',
  },
  {
    id: 'low_coupling',
    label: 'Low Coupling: narrow props and typed boundaries.',
  },
  {
    id: 'dry_helpers',
    label: 'Pure Domain Logic: calculations kept outside UI.',
  },
  {
    id: 'error_boundaries',
    label: 'Boundary Guards: null and error states handled cleanly.',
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
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Puzzle className="size-4" />
            1. Design Patterns (GoF)
          </h3>
          <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] tabular-nums">
            {data.patterns.length} selected
          </span>
        </div>

        <div className="space-y-4">
          {PATTERN_GROUPS.map((group) => (
            <div key={group.category} className="space-y-2">
              <span
                className={cn(
                  'inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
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
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                          : 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)]'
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
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Component className="size-4 text-[var(--text-primary)]" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            2. Cohesion &amp; Coupling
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
                    ? MATTE_CHECKED_CARD
                    : 'border-[var(--border-default)] bg-[var(--bg-subtle)]/50 hover:border-[var(--border-default)] hover:bg-[var(--bg-subtle)] active:bg-[var(--border-default)]'
                )}
              >
                {checked ? (
                  <CheckSquare className="mt-0.5 size-4 shrink-0 text-[var(--status-success)]" />
                ) : (
                  <Square className="mt-0.5 size-4 shrink-0 text-[var(--text-secondary)]" />
                )}
                <span className="text-[var(--text-primary)]">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5 pt-2">
          <Label htmlFor="component-review" className="text-xs font-semibold text-[var(--text-primary)]">
            Notes
          </Label>
          <Textarea
            id="component-review"
            rows={3}
            placeholder="Pattern choices and module boundaries..."
            value={data.reviewNotes}
            onChange={(e) => onChange({ ...data, reviewNotes: e.target.value })}
            className="border-[var(--border-default)] text-xs"
          />
        </div>
      </div>
    </div>
  );
}
