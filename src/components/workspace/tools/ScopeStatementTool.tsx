'use client';

import { CheckCircle2, FileText, PackageCheck, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { nextClientId } from '@/lib/sdlc/id';
import { MATTE_DELETE_BTN } from '@/lib/ui/tones';
import type { ScopeListItem, ScopeStatementPayload } from '@/types/database';

interface ScopeStatementToolProps {
  value: ScopeStatementPayload | undefined;
  onChange: (next: ScopeStatementPayload) => void;
}

const DEFAULT_SCOPE: ScopeStatementPayload = {
  description: '',
  acceptanceCriteria: [
    { id: 'ac-1', text: 'Core flows pass QA with zero critical bugs.' },
  ],
  deliverables: [
    { id: 'del-1', text: 'Deployed web app with RLS-protected database.' },
  ],
  assumptions: '',
  exclusions: '',
  constraints: '',
};

export function ScopeStatementTool({ value, onChange }: ScopeStatementToolProps) {
  const data: ScopeStatementPayload = {
    description: value?.description ?? DEFAULT_SCOPE.description,
    acceptanceCriteria:
      value?.acceptanceCriteria !== undefined
        ? value.acceptanceCriteria
        : DEFAULT_SCOPE.acceptanceCriteria,
    deliverables:
      value?.deliverables !== undefined ? value.deliverables : DEFAULT_SCOPE.deliverables,
    assumptions: value?.assumptions ?? '',
    exclusions: value?.exclusions ?? '',
    constraints: value?.constraints ?? '',
  };

  function updateList(
    key: 'acceptanceCriteria' | 'deliverables',
    nextList: ScopeListItem[]
  ) {
    onChange({
      ...data,
      [key]: nextList,
    });
  }

  function addItem(key: 'acceptanceCriteria' | 'deliverables') {
    const prefix = key === 'acceptanceCriteria' ? 'ac' : 'del';
    updateList(key, [...data[key], { id: nextClientId(prefix), text: '' }]);
  }

  function updateItem(
    key: 'acceptanceCriteria' | 'deliverables',
    id: string,
    text: string
  ) {
    updateList(
      key,
      data[key].map((item) => (item.id === id ? { ...item, text } : item))
    );
  }

  function removeItem(key: 'acceptanceCriteria' | 'deliverables', id: string) {
    updateList(
      key,
      data[key].filter((item) => item.id !== id)
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Scope Description */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-3 flex items-center gap-2">
          <FileText className="size-4 text-[var(--text-primary)]" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">1. Scope Description</h3>
        </div>
        <Textarea
          rows={4}
          placeholder="What v1.0 delivers and its boundaries..."
          value={data.description}
          onChange={(e) => onChange({ ...data, description: e.target.value })}
          className="border-[var(--border-default)] text-sm"
        />
      </div>

      {/* 2. Acceptance Criteria & Deliverables */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <CheckCircle2 className="size-4 text-[var(--status-success)]" />
              2. Acceptance Criteria
            </h3>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => addItem('acceptanceCriteria')}
              className="border-[var(--border-default)] text-xs"
            >
              <Plus className="size-3" />
              Add Criterion
            </Button>
          </div>
          <div className="space-y-2">
            {data.acceptanceCriteria.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-2">
                <span className="w-12 shrink-0 rounded border border-[var(--border-default)] bg-[var(--bg-subtle)] px-1.5 py-1 text-center font-mono text-[10px] font-semibold text-[var(--text-primary)]">
                  AC-{idx + 1}
                </span>
                <Input
                  value={item.text}
                  placeholder="Pass condition..."
                  onChange={(e) => updateItem('acceptanceCriteria', item.id, e.target.value)}
                  className="h-8 flex-1 border-[var(--border-default)] text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeItem('acceptanceCriteria', item.id)}
                  aria-label="Remove acceptance criterion"
                  className={MATTE_DELETE_BTN}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <PackageCheck className="size-4 text-violet-600" />
              3. Key Deliverables
            </h3>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => addItem('deliverables')}
              className="border-[var(--border-default)] text-xs"
            >
              <Plus className="size-3" />
              Add Deliverable
            </Button>
          </div>
          <div className="space-y-2">
            {data.deliverables.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-2">
                <span className="w-14 shrink-0 rounded border border-[var(--border-default)] bg-[var(--bg-subtle)] px-1.5 py-1 text-center font-mono text-[10px] font-semibold text-[var(--text-primary)]">
                  DEL-{idx + 1}
                </span>
                <Input
                  value={item.text}
                  placeholder="Deliverable item..."
                  onChange={(e) => updateItem('deliverables', item.id, e.target.value)}
                  className="h-8 flex-1 border-[var(--border-default)] text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeItem('deliverables', item.id)}
                  aria-label="Remove deliverable"
                  className={MATTE_DELETE_BTN}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Assumptions, Exclusions & Constraints */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex items-center gap-2">
          <ShieldAlert className="size-4 text-[var(--status-warning)]" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            4. Assumptions, Exclusions &amp; Constraints
          </h3>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="scope-assumptions" className="text-xs font-medium text-[var(--text-primary)]">
              Assumptions
            </Label>
            <Textarea
              id="scope-assumptions"
              rows={3}
              placeholder="e.g., Modern browsers; free tier hosting..."
              value={data.assumptions}
              onChange={(e) => onChange({ ...data, assumptions: e.target.value })}
              className="border-[var(--border-default)] bg-[var(--bg-subtle)]/40 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="scope-exclusions" className="text-xs font-medium text-[var(--text-primary)]">
              Exclusions (Out of Scope)
            </Label>
            <Textarea
              id="scope-exclusions"
              rows={3}
              placeholder="e.g., Mobile apps, offline sync..."
              value={data.exclusions}
              onChange={(e) => onChange({ ...data, exclusions: e.target.value })}
              className="border-[var(--border-default)] bg-[var(--bg-subtle)]/40 text-xs"
            />
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <Label htmlFor="scope-constraints" className="text-xs font-medium text-[var(--text-primary)]">
            Constraints
          </Label>
          <Textarea
            id="scope-constraints"
            rows={2}
            placeholder="e.g., 12-week deadline, $0 infra budget..."
            value={data.constraints}
            onChange={(e) => onChange({ ...data, constraints: e.target.value })}
            className="border-[var(--border-default)] bg-[var(--bg-subtle)]/40 text-xs"
          />
        </div>
      </div>
    </div>
  );
}
