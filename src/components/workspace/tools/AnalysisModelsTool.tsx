'use client';

import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Database,
  Plus,
  Square,
  Trash2,
  Workflow,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { nextClientId } from '@/lib/sdlc/id';
import { validateUseCaseName } from '@/lib/sdlc/usecase-validator';
import { cn } from '@/lib/utils';
import type {
  ActorEntry,
  AnalysisModelsPayload,
  DataDictionaryEntry,
  UseCaseEntry,
} from '@/types/database';

interface AnalysisModelsToolProps {
  value: AnalysisModelsPayload | undefined;
  onChange: (next: AnalysisModelsPayload) => void;
}

const DEFAULT_ANALYSIS_DATA: AnalysisModelsPayload = {
  actors: [
    {
      id: 'act-1',
      name: 'Developer',
      kind: 'Primary',
      description: 'Creates and progresses projects through SDLC phases.',
    },
    {
      id: 'act-2',
      name: 'Supabase Auth',
      kind: 'Secondary',
      description: 'External identity provider validating sessions.',
    },
  ],
  useCases: [
    {
      id: 'uc-1',
      code: 'UC-01',
      name: 'Create Project',
      actor: 'Developer',
      summary: 'Initializes a workspace and seeds all 9 SDLC phases.',
    },
    {
      id: 'uc-2',
      code: 'UC-02',
      name: 'Verify Session',
      actor: 'Supabase Auth',
      summary: 'Validates JWT session before loading protected routes.',
    },
  ],
  dataDictionary: [
    {
      id: 'dd-1',
      fieldName: 'project_id',
      dataType: 'uuid',
      size: '16 bytes',
      required: true,
      unique: false,
      defaultValue: 'gen_random_uuid()',
      description: 'Foreign key referencing public.projects(id).',
    },
    {
      id: 'dd-2',
      fieldName: 'req_code',
      dataType: 'text',
      size: '16 chars',
      required: true,
      unique: true,
      defaultValue: '—',
      description: 'Monospace requirement identifier (e.g., UR1, FR 1.1).',
    },
  ],
};

const DATA_TYPES = [
  'uuid',
  'text',
  'varchar',
  'integer',
  'smallint',
  'numeric',
  'boolean',
  'timestamptz',
  'date',
  'jsonb',
];

export function AnalysisModelsTool({ value, onChange }: AnalysisModelsToolProps) {
  const data: AnalysisModelsPayload = {
    actors: value?.actors !== undefined ? value.actors : DEFAULT_ANALYSIS_DATA.actors,
    useCases: value?.useCases !== undefined ? value.useCases : DEFAULT_ANALYSIS_DATA.useCases,
    dataDictionary:
      value?.dataDictionary !== undefined
        ? value.dataDictionary
        : DEFAULT_ANALYSIS_DATA.dataDictionary,
  };

  function addActor() {
    onChange({
      ...data,
      actors: [
        ...data.actors,
        {
          id: nextClientId('act'),
          name: '',
          kind: 'Primary',
          description: '',
        },
      ],
    });
  }

  function updateActor(id: string, patch: Partial<ActorEntry>) {
    onChange({
      ...data,
      actors: data.actors.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    });
  }

  function removeActor(id: string) {
    onChange({
      ...data,
      actors: data.actors.filter((a) => a.id !== id),
    });
  }

  function addUseCase() {
    const nextNum = data.useCases.length + 1;
    const code = `UC-${String(nextNum).padStart(2, '0')}`;
    onChange({
      ...data,
      useCases: [
        ...data.useCases,
        {
          id: nextClientId('uc'),
          code,
          name: '',
          actor: data.actors[0]?.name ?? 'User',
          summary: '',
        },
      ],
    });
  }

  function updateUseCase(id: string, patch: Partial<UseCaseEntry>) {
    onChange({
      ...data,
      useCases: data.useCases.map((uc) => (uc.id === id ? { ...uc, ...patch } : uc)),
    });
  }

  function removeUseCase(id: string) {
    onChange({
      ...data,
      useCases: data.useCases.filter((uc) => uc.id !== id),
    });
  }

  function addDataField() {
    onChange({
      ...data,
      dataDictionary: [
        ...data.dataDictionary,
        {
          id: nextClientId('dd'),
          fieldName: '',
          dataType: 'text',
          size: '—',
          required: true,
          unique: false,
          defaultValue: '—',
          description: '',
        },
      ],
    });
  }

  function updateDataField(id: string, patch: Partial<DataDictionaryEntry>) {
    onChange({
      ...data,
      dataDictionary: data.dataDictionary.map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    });
  }

  function removeDataField(id: string) {
    onChange({
      ...data,
      dataDictionary: data.dataDictionary.filter((row) => row.id !== id),
    });
  }

  return (
    <div className="space-y-6">
      {/* 1. Use Case Diagram Helper */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5 space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <Workflow className="size-4" />
              1. Use Case Diagram Helper (Actors &amp; Verb + Object Validator)
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Define actors and verify every use case follows strict <code className="font-mono">Verb + Object</code> naming.
            </p>
          </div>
        </div>

        {/* Actors */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#1F1F1F]">Actors (Primary &amp; Secondary)</p>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={addActor}
              className="border-[#E5E5E3] text-xs"
            >
              <Plus className="size-3" />
              Add Actor
            </Button>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {data.actors.map((actor) => (
              <div
                key={actor.id}
                className="flex flex-col gap-2 rounded-lg border border-[#E5E5E3] bg-[#F7F7F5]/60 p-3"
              >
                <div className="flex items-center gap-2">
                  <Input
                    value={actor.name}
                    placeholder="Actor name"
                    onChange={(e) => updateActor(actor.id, { name: e.target.value })}
                    className="h-7 flex-1 border-[#E5E5E3] bg-[#FFFFFF] text-xs font-medium"
                  />
                  <Select
                    value={actor.kind}
                    onValueChange={(v) =>
                      v && updateActor(actor.id, { kind: v as 'Primary' | 'Secondary' })
                    }
                  >
                    <SelectTrigger className="h-7 w-28 border-[#E5E5E3] bg-[#FFFFFF] text-[11px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Primary">Primary</SelectItem>
                      <SelectItem value="Secondary">Secondary</SelectItem>
                    </SelectContent>
                  </Select>
                  <button
                    type="button"
                    onClick={() => removeActor(actor.id)}
                    aria-label="Remove actor"
                    className="rounded p-1 text-[#9B9B96] hover:bg-[#FFFFFF] hover:text-red-600"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <Input
                  value={actor.description}
                  placeholder="Role / interaction boundary..."
                  onChange={(e) => updateActor(actor.id, { description: e.target.value })}
                  className="h-7 border-[#E5E5E3] bg-[#FFFFFF] text-[11px]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Use Cases */}
        <div className="space-y-2 border-t border-[#E5E5E3] pt-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#1F1F1F]">Use Cases</p>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={addUseCase}
              className="border-[#E5E5E3] text-xs"
            >
              <Plus className="size-3" />
              Add Use Case
            </Button>
          </div>

          <div className="space-y-2">
            {data.useCases.map((uc) => {
              const validation = validateUseCaseName(uc.name);
              return (
                <div
                  key={uc.id}
                  className="rounded-lg border border-[#E5E5E3] bg-[#FFFFFF] p-3"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Input
                      value={uc.code}
                      onChange={(e) => updateUseCase(uc.id, { code: e.target.value })}
                      className="h-8 w-20 border-[#E5E5E3] font-mono text-xs font-semibold"
                    />
                    <Input
                      value={uc.name}
                      placeholder="Verb + Object (e.g., Generate Report)"
                      onChange={(e) => updateUseCase(uc.id, { name: e.target.value })}
                      className="h-8 flex-1 border-[#E5E5E3] text-xs font-medium"
                    />
                    <Input
                      value={uc.actor}
                      placeholder="Actor"
                      onChange={(e) => updateUseCase(uc.id, { actor: e.target.value })}
                      className="h-8 w-full border-[#E5E5E3] text-xs sm:w-36"
                    />
                    <button
                      type="button"
                      onClick={() => removeUseCase(uc.id)}
                      aria-label="Remove use case"
                      className="self-end rounded p-1 text-[#9B9B96] hover:bg-[#F7F7F5] hover:text-red-600 sm:self-center"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>

                  <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <Input
                      value={uc.summary}
                      placeholder="Brief goal or trigger condition..."
                      onChange={(e) => updateUseCase(uc.id, { summary: e.target.value })}
                      className="h-7 flex-1 border-[#E5E5E3] bg-[#F7F7F5]/40 text-[11px]"
                    />
                    <span
                      className={cn(
                        'inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium',
                        validation.status === 'valid'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : validation.status === 'warning'
                            ? 'border-amber-200 bg-amber-50 text-amber-800'
                            : 'border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68]'
                      )}
                    >
                      {validation.status === 'valid' ? (
                        <CheckCircle2 className="size-3" />
                      ) : (
                        <AlertTriangle className="size-3" />
                      )}
                      {validation.message}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Data Dictionary Builder */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <Database className="size-4" />
              2. Data Dictionary Builder
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Document field names, types, sizes, nullability, uniqueness, defaults, and semantics.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addDataField}
            className="h-8 border-[#E5E5E3] text-xs"
          >
            <Plus className="size-3.5" />
            Add Field
          </Button>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E5E5E3]">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68]">
              <tr>
                <th className="w-36 px-2.5 py-2 font-medium">Field Name</th>
                <th className="w-28 px-2.5 py-2 font-medium">Data Type</th>
                <th className="w-24 px-2.5 py-2 font-medium">Size</th>
                <th className="w-16 px-2 py-2 text-center font-medium">Req?</th>
                <th className="w-16 px-2 py-2 text-center font-medium">Uniq?</th>
                <th className="w-28 px-2.5 py-2 font-medium">Default</th>
                <th className="px-2.5 py-2 font-medium">Description</th>
                <th className="w-9 px-2 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3]">
              {data.dataDictionary.map((row) => (
                <tr key={row.id} className="bg-[#FFFFFF]">
                  <td className="px-2.5 py-1.5">
                    <Input
                      value={row.fieldName}
                      placeholder="user_id"
                      onChange={(e) => updateDataField(row.id, { fieldName: e.target.value })}
                      className="h-7 border-[#E5E5E3] font-mono text-xs"
                    />
                  </td>
                  <td className="px-2.5 py-1.5">
                    <Select
                      value={row.dataType}
                      onValueChange={(v) => v && updateDataField(row.id, { dataType: v })}
                    >
                      <SelectTrigger className="h-7 w-full border-[#E5E5E3] font-mono text-[11px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DATA_TYPES.map((dt) => (
                          <SelectItem key={dt} value={dt}>
                            {dt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-2.5 py-1.5">
                    <Input
                      value={row.size}
                      placeholder="255"
                      onChange={(e) => updateDataField(row.id, { size: e.target.value })}
                      className="h-7 border-[#E5E5E3] font-mono text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => updateDataField(row.id, { required: !row.required })}
                      aria-label="Toggle required"
                      className="inline-flex items-center justify-center rounded p-1 hover:bg-[#F7F7F5]"
                    >
                      {row.required ? (
                        <CheckSquare className="size-4 text-emerald-600" />
                      ) : (
                        <Square className="size-4 text-[#9B9B96]" />
                      )}
                    </button>
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => updateDataField(row.id, { unique: !row.unique })}
                      aria-label="Toggle unique"
                      className="inline-flex items-center justify-center rounded p-1 hover:bg-[#F7F7F5]"
                    >
                      {row.unique ? (
                        <CheckSquare className="size-4 text-indigo-600" />
                      ) : (
                        <Square className="size-4 text-[#9B9B96]" />
                      )}
                    </button>
                  </td>
                  <td className="px-2.5 py-1.5">
                    <Input
                      value={row.defaultValue}
                      placeholder="—"
                      onChange={(e) => updateDataField(row.id, { defaultValue: e.target.value })}
                      className="h-7 border-[#E5E5E3] font-mono text-xs"
                    />
                  </td>
                  <td className="px-2.5 py-1.5">
                    <Input
                      value={row.description}
                      placeholder="Purpose & constraints"
                      onChange={(e) => updateDataField(row.id, { description: e.target.value })}
                      className="h-7 border-[#E5E5E3] text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5 text-right">
                    <button
                      type="button"
                      onClick={() => removeDataField(row.id)}
                      aria-label="Remove data dictionary row"
                      className="rounded p-1 text-[#9B9B96] hover:bg-[#F7F7F5] hover:text-red-600"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
