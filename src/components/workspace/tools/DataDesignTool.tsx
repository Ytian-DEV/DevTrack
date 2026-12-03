'use client';

import { CheckSquare, Database, Layers, Square } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { DatabaseParadigm, DataDesignPayload, NormalFormKey } from '@/types/database';

interface DataDesignToolProps {
  value: DataDesignPayload | undefined;
  onChange: (next: DataDesignPayload) => void;
}

const DB_PARADIGMS: {
  value: DatabaseParadigm;
  title: string;
  subtitle: string;
  description: string;
}[] = [
  {
    value: 'rdbms',
    title: 'RDBMS / PostgreSQL',
    subtitle: 'ACID · Joins · RLS',
    description: 'Best for relational data integrity, strict foreign keys, and Supabase Row-Level Security.',
  },
  {
    value: 'nosql',
    title: 'NoSQL / Document',
    subtitle: 'Flexible · Horizontal Scale',
    description: 'Best for schemaless documents, high write throughput, or nested event streams.',
  },
  {
    value: 'hybrid',
    title: 'Hybrid (PostgreSQL + JSONB)',
    subtitle: 'Relational + Document',
    description: 'Combines 3NF core tables with flexible JSONB payloads for dynamic form/step schemas.',
  },
];

const NORMAL_FORMS: {
  key: NormalFormKey;
  code: string;
  title: string;
  rule: string;
}[] = [
  {
    key: '1nf',
    code: '1NF',
    title: 'First Normal Form',
    rule: 'Every column holds atomic values; no repeating groups; primary key uniquely identifies each row.',
  },
  {
    key: '2nf',
    code: '2NF',
    title: 'Second Normal Form',
    rule: 'In 1NF and every non-key attribute depends on the entire primary key (no partial dependencies).',
  },
  {
    key: '3nf',
    code: '3NF',
    title: 'Third Normal Form',
    rule: 'In 2NF and no non-key attribute depends transitively on another non-key attribute.',
  },
  {
    key: 'bcnf',
    code: 'BCNF',
    title: 'Boyce-Codd Normal Form',
    rule: 'Every non-trivial functional dependency X → Y has X as a superkey.',
  },
  {
    key: '4nf',
    code: '4NF',
    title: 'Fourth Normal Form',
    rule: 'In BCNF and contains no non-trivial multi-valued dependencies.',
  },
  {
    key: '5nf',
    code: '5NF',
    title: 'Fifth Normal Form',
    rule: 'Project-join normal form; tables cannot be losslessly decomposed into smaller projections.',
  },
];

const DEFAULT_NORMAL_FORMS: Record<NormalFormKey, boolean> = {
  '1nf': false,
  '2nf': false,
  '3nf': false,
  bcnf: false,
  '4nf': false,
  '5nf': false,
};

export function DataDesignTool({ value, onChange }: DataDesignToolProps) {
  const data: DataDesignPayload = {
    databaseType: value?.databaseType ?? 'rdbms',
    normalForms: {
      ...DEFAULT_NORMAL_FORMS,
      ...(value?.normalForms ?? {}),
    },
    erdNotes: value?.erdNotes ?? '',
    denormalizationNotes: value?.denormalizationNotes ?? '',
  };

  const checkedCount = NORMAL_FORMS.filter((nf) => data.normalForms[nf.key]).length;

  function toggleNormalForm(key: NormalFormKey) {
    onChange({
      ...data,
      normalForms: {
        ...data.normalForms,
        [key]: !data.normalForms[key],
      },
    });
  }

  return (
    <div className="space-y-6">
      {/* 1. Database Paradigm Selector */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-3 flex items-center gap-2">
          <Database className="size-4 text-[#1F1F1F]" />
          <h3 className="text-sm font-semibold text-[#1F1F1F]">1. Database Architecture Choice</h3>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {DB_PARADIGMS.map((opt) => {
            const active = data.databaseType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ ...data, databaseType: opt.value })}
                className={cn(
                  'flex flex-col items-start rounded-xl border p-3.5 text-left transition-all',
                  active
                    ? 'border-[#1F1F1F] bg-[#F7F7F5] ring-1 ring-[#1F1F1F]'
                    : 'border-[#E5E5E3] bg-[#FFFFFF] hover:bg-[#F7F7F5]/60'
                )}
              >
                <span className="font-mono text-[10px] text-[#6B6B68]">{opt.subtitle}</span>
                <span className="mt-1 text-xs font-semibold text-[#1F1F1F]">{opt.title}</span>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#6B6B68]">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Normalization Checklist */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <Layers className="size-4" />
              2. Normalization Verification Checklist (1NF–5NF / BCNF)
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Confirm each normal form verified across your Entity-Relationship Diagram (ERD).
            </p>
          </div>
          <span className="rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-cyan-800">
            {checkedCount} / 6 verified
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {NORMAL_FORMS.map((nf) => {
            const checked = Boolean(data.normalForms[nf.key]);
            return (
              <button
                key={nf.key}
                type="button"
                onClick={() => toggleNormalForm(nf.key)}
                className={cn(
                  'flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors',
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
                <div>
                  <p className="text-xs font-semibold text-[#1F1F1F]">
                    <span className="mr-1.5 rounded border border-[#E5E5E3] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px]">
                      {nf.code}
                    </span>
                    {nf.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#6B6B68]">{nf.rule}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. ERD & Denormalization Notes */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="erd-entities" className="text-xs font-semibold text-[#1F1F1F]">
            Core Entities, Foreign Keys &amp; Indexes
          </Label>
          <Textarea
            id="erd-entities"
            rows={3}
            placeholder="projects (1) -> (*) project_steps, requirements, wbs_tasks, test_cases, defects..."
            value={data.erdNotes}
            onChange={(e) => onChange({ ...data, erdNotes: e.target.value })}
            className="border-[#E5E5E3] text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="denorm-notes" className="text-xs font-semibold text-[#1F1F1F]">
            Denormalization, Generated Columns &amp; Performance Notes
          </Label>
          <Textarea
            id="denorm-notes"
            rows={3}
            placeholder="e.g., defects.rpn stored generated column; JSONB data_payload for dynamic step forms; composite indexes on (project_id, phase_number)..."
            value={data.denormalizationNotes}
            onChange={(e) => onChange({ ...data, denormalizationNotes: e.target.value })}
            className="border-[#E5E5E3] bg-[#F7F7F5]/40 text-xs"
          />
        </div>
      </div>
    </div>
  );
}
