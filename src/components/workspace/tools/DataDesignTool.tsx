'use client';

import { CheckSquare, Database, Layers, Square } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { MATTE_BADGE, MATTE_CHECKED_CARD } from '@/lib/ui/tones';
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
    description: 'Relational tables, foreign keys, and RLS.',
  },
  {
    value: 'nosql',
    title: 'NoSQL / Document',
    subtitle: 'Flexible · Scale',
    description: 'Schemaless documents and event streams.',
  },
  {
    value: 'hybrid',
    title: 'Hybrid (Postgres + JSONB)',
    subtitle: 'Relational + Document',
    description: 'Normalized tables plus JSONB for dynamic data.',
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
    rule: 'Atomic columns, no repeating groups, primary key.',
  },
  {
    key: '2nf',
    code: '2NF',
    title: 'Second Normal Form',
    rule: '1NF with no partial key dependencies.',
  },
  {
    key: '3nf',
    code: '3NF',
    title: 'Third Normal Form',
    rule: '2NF with no transitive dependencies.',
  },
  {
    key: 'bcnf',
    code: 'BCNF',
    title: 'Boyce-Codd Normal Form',
    rule: 'Every determinant is a superkey.',
  },
  {
    key: '4nf',
    code: '4NF',
    title: 'Fourth Normal Form',
    rule: 'BCNF with no multi-valued dependencies.',
  },
  {
    key: '5nf',
    code: '5NF',
    title: 'Fifth Normal Form',
    rule: 'No further lossless join decompositions.',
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
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-3 flex items-center gap-2">
          <Database className="size-4 text-[var(--text-primary)]" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">1. Database</h3>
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
                    ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)] ring-1 ring-[var(--accent-primary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] hover:bg-[var(--bg-subtle)] active:bg-[var(--border-default)]'
                )}
              >
                <span className="text-[10px] font-medium text-[var(--text-secondary)]">{opt.subtitle}</span>
                <span className="mt-1 text-xs font-semibold text-[var(--text-primary)]">{opt.title}</span>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Normalization Checklist */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Layers className="size-4" />
            2. Normalization (1NF–5NF)
          </h3>
          <span className={cn('rounded-full border px-2.5 py-0.5 text-[11px] font-medium tabular-nums', MATTE_BADGE.cyan)}>
            {checkedCount} / 6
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
                    ? MATTE_CHECKED_CARD
                    : 'border-[var(--border-default)] bg-[var(--bg-subtle)]/50 hover:border-[var(--border-default)] hover:bg-[var(--bg-subtle)] active:bg-[var(--border-default)]'
                )}
              >
                {checked ? (
                  <CheckSquare className="mt-0.5 size-4 shrink-0 text-[var(--status-success)]" />
                ) : (
                  <Square className="mt-0.5 size-4 shrink-0 text-[var(--text-secondary)]" />
                )}
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    <span className="mr-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px]">
                      {nf.code}
                    </span>
                    {nf.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">{nf.rule}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. ERD & Denormalization Notes */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="erd-entities" className="text-xs font-semibold text-[var(--text-primary)]">
            Entities, Keys &amp; Indexes
          </Label>
          <Textarea
            id="erd-entities"
            rows={3}
            placeholder="projects -> project_steps, requirements, wbs_tasks..."
            value={data.erdNotes}
            onChange={(e) => onChange({ ...data, erdNotes: e.target.value })}
            className="border-[var(--border-default)] text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="denorm-notes" className="text-xs font-semibold text-[var(--text-primary)]">
            Denormalization &amp; Performance
          </Label>
          <Textarea
            id="denorm-notes"
            rows={3}
            placeholder="Generated columns, JSONB fields, composite indexes..."
            value={data.denormalizationNotes}
            onChange={(e) => onChange({ ...data, denormalizationNotes: e.target.value })}
            className="border-[var(--border-default)] bg-[var(--bg-subtle)]/40 text-xs"
          />
        </div>
      </div>
    </div>
  );
}
