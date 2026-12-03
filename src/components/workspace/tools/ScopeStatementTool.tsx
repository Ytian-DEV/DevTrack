'use client';

import { CheckCircle2, FileText, PackageCheck, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { nextClientId } from '@/lib/sdlc/id';
import type { ScopeListItem, ScopeStatementPayload } from '@/types/database';

interface ScopeStatementToolProps {
  value: ScopeStatementPayload | undefined;
  onChange: (next: ScopeStatementPayload) => void;
}

const DEFAULT_SCOPE: ScopeStatementPayload = {
  description: '',
  acceptanceCriteria: [
    { id: 'ac-1', text: 'All core user journeys pass end-to-end validation with zero critical defects.' },
  ],
  deliverables: [
    { id: 'del-1', text: 'Production web application deployed with RLS-protected PostgreSQL schema.' },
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
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-3 flex items-center gap-2">
          <FileText className="size-4 text-[#1F1F1F]" />
          <h3 className="text-sm font-semibold text-[#1F1F1F]">1. Project Scope Description</h3>
        </div>
        <p className="mb-3 text-xs text-[#6B6B68]">
          Summarize the product boundaries, major modules, and target release capability.
        </p>
        <Textarea
          rows={4}
          placeholder="Describe what v1.0 will deliver, core workflows covered, and system boundaries..."
          value={data.description}
          onChange={(e) => onChange({ ...data, description: e.target.value })}
          className="border-[#E5E5E3] text-sm"
        />
      </div>

      {/* 2. Acceptance Criteria & Deliverables */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <CheckCircle2 className="size-4 text-emerald-600" />
              2. Acceptance Criteria
            </h3>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => addItem('acceptanceCriteria')}
              className="border-[#E5E5E3] text-xs"
            >
              <Plus className="size-3" />
              Add Criterion
            </Button>
          </div>
          <div className="space-y-2">
            {data.acceptanceCriteria.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-2">
                <span className="w-12 shrink-0 rounded border border-[#E5E5E3] bg-[#F7F7F5] px-1.5 py-1 text-center font-mono text-[10px] font-semibold text-[#1F1F1F]">
                  AC-{idx + 1}
                </span>
                <Input
                  value={item.text}
                  placeholder="Objective pass condition..."
                  onChange={(e) => updateItem('acceptanceCriteria', item.id, e.target.value)}
                  className="h-8 flex-1 border-[#E5E5E3] text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeItem('acceptanceCriteria', item.id)}
                  aria-label="Remove acceptance criterion"
                  className="rounded p-1 text-[#9B9B96] hover:bg-[#F7F7F5] hover:text-red-600"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <PackageCheck className="size-4 text-violet-600" />
              3. Key Deliverables
            </h3>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => addItem('deliverables')}
              className="border-[#E5E5E3] text-xs"
            >
              <Plus className="size-3" />
              Add Deliverable
            </Button>
          </div>
          <div className="space-y-2">
            {data.deliverables.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-2">
                <span className="w-14 shrink-0 rounded border border-[#E5E5E3] bg-[#F7F7F5] px-1.5 py-1 text-center font-mono text-[10px] font-semibold text-[#1F1F1F]">
                  DEL-{idx + 1}
                </span>
                <Input
                  value={item.text}
                  placeholder="Tangible artifact or release item..."
                  onChange={(e) => updateItem('deliverables', item.id, e.target.value)}
                  className="h-8 flex-1 border-[#E5E5E3] text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeItem('deliverables', item.id)}
                  aria-label="Remove deliverable"
                  className="rounded p-1 text-[#9B9B96] hover:bg-[#F7F7F5] hover:text-red-600"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Assumptions, Exclusions & Constraints */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex items-center gap-2">
          <ShieldAlert className="size-4 text-amber-600" />
          <h3 className="text-sm font-semibold text-[#1F1F1F]">
            4. Assumptions, Exclusions &amp; Constraints
          </h3>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="scope-assumptions" className="text-xs font-medium text-[#1F1F1F]">
              Assumptions
            </Label>
            <Textarea
              id="scope-assumptions"
              rows={3}
              placeholder="e.g., Users have modern browsers; Supabase free/pro tier covers initial traffic..."
              value={data.assumptions}
              onChange={(e) => onChange({ ...data, assumptions: e.target.value })}
              className="border-[#E5E5E3] bg-[#F7F7F5]/40 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="scope-exclusions" className="text-xs font-medium text-[#1F1F1F]">
              Explicit Exclusions (Out of Scope for v1.0)
            </Label>
            <Textarea
              id="scope-exclusions"
              rows={3}
              placeholder="e.g., Native iOS/Android apps, offline sync, multi-currency billing..."
              value={data.exclusions}
              onChange={(e) => onChange({ ...data, exclusions: e.target.value })}
              className="border-[#E5E5E3] bg-[#F7F7F5]/40 text-xs"
            />
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <Label htmlFor="scope-constraints" className="text-xs font-medium text-[#1F1F1F]">
            Project Constraints (Schedule, Budget, Technical, Regulatory)
          </Label>
          <Textarea
            id="scope-constraints"
            rows={2}
            placeholder="e.g., 12-week capstone deadline, zero paid infrastructure budget, Data Privacy compliance..."
            value={data.constraints}
            onChange={(e) => onChange({ ...data, constraints: e.target.value })}
            className="border-[#E5E5E3] bg-[#F7F7F5]/40 text-xs"
          />
        </div>
      </div>
    </div>
  );
}
