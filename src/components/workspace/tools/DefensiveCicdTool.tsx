'use client';

import { CheckSquare, GitBranch, ShieldCheck, Square } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { MATTE_CHECKED_CARD } from '@/lib/ui/tones';
import type { DefensiveCicdPayload } from '@/types/database';

interface DefensiveCicdToolProps {
  value: DefensiveCicdPayload | undefined;
  onChange: (next: DefensiveCicdPayload) => void;
}

const DEFENSIVE_GROUPS: {
  title: string;
  items: { id: string; label: string; detail: string }[];
}[] = [
  {
    title: 'Defensive Coding',
    items: [
      {
        id: 'type_checking',
        label: 'Strict Type Checking (tsc)',
        detail: 'No implicit any or suppressed errors.',
      },
      {
        id: 'input_validation',
        label: 'Input Validation',
        detail: 'Validate URLs, emails, files, and bounds.',
      },
      {
        id: 'assertions',
        label: 'Precondition Guards',
        detail: 'Fail fast on missing auth or invalid state.',
      },
      {
        id: 'output_encoding',
        label: 'Output Encoding & XSS',
        detail: 'No unsanitized HTML injection.',
      },
      {
        id: 'error_recovery',
        label: 'Error Recovery',
        detail: 'Clear inline errors and retry paths.',
      },
    ],
  },
  {
    title: 'Git Flow & CI/CD',
    items: [
      {
        id: 'git_flow',
        label: 'Branch Protection',
        detail: 'Protected main; work on develop and feature/*.',
      },
      {
        id: 'ci_pipeline',
        label: 'CI/CD Checks',
        detail: 'Automated lint, typecheck, and build.',
      },
    ],
  },
];

const ALL_ITEMS = DEFENSIVE_GROUPS.flatMap((g) => g.items);

export function DefensiveCicdTool({ value, onChange }: DefensiveCicdToolProps) {
  const data: DefensiveCicdPayload = {
    checks: value?.checks ?? {},
    repoUrl: value?.repoUrl ?? '',
    pipelineNotes: value?.pipelineNotes ?? '',
  };

  const checkedCount = ALL_ITEMS.filter((i) => Boolean(data.checks[i.id])).length;
  const scorePct = Math.round((checkedCount / ALL_ITEMS.length) * 100);

  function toggleItem(id: string) {
    onChange({
      ...data,
      checks: {
        ...data.checks,
        [id]: !data.checks[id],
      },
    });
  }

  return (
    <div className="space-y-6">
      {/* Score Header */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
            <ShieldCheck className="size-4 text-emerald-600" />
            Defensive Coding &amp; CI/CD
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-semibold tracking-tight text-[#1F1F1F] tabular-nums">{scorePct}%</span>
            <span className="rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 py-0.5 text-[11px] font-medium text-[#6B6B68] tabular-nums">
              {checkedCount}/{ALL_ITEMS.length} verified
            </span>
          </div>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EFEFEC]">
          <div
            className="h-full rounded-full bg-[#228564] transition-all"
            style={{ width: `${scorePct}%` }}
          />
        </div>
      </div>

      {/* Checklist Groups */}
      {DEFENSIVE_GROUPS.map((group) => (
        <div key={group.title} className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
          <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6B6B68]">
            <GitBranch className="size-3.5" />
            {group.title}
          </h4>
          <div className="space-y-2">
            {group.items.map((item) => {
              const checked = Boolean(data.checks[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className={cn(
                    'flex w-full items-start gap-2.5 rounded-xl border p-3 text-left transition-colors',
                    checked
                      ? MATTE_CHECKED_CARD
                      : 'border-[#E5E5E3] bg-[#F7F7F5]/50 hover:border-[#B5B5B0] hover:bg-[#EFEFEC] active:bg-[#E4E4DF]'
                  )}
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 size-4 shrink-0 text-[#228564]" />
                  ) : (
                    <Square className="mt-0.5 size-4 shrink-0 text-[#9B9B96]" />
                  )}
                  <div>
                    <p className="text-xs font-semibold text-[#1F1F1F]">{item.label}</p>
                    <p className="mt-0.5 text-[11px] text-[#6B6B68]">{item.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Pipeline URL & Notes */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="cicd-repo-url" className="text-xs font-semibold text-[#1F1F1F]">
            Repo / CI URL
          </Label>
          <Input
            id="cicd-repo-url"
            type="url"
            placeholder="https://github.com/org/repo/actions"
            value={data.repoUrl}
            onChange={(e) => onChange({ ...data, repoUrl: e.target.value })}
            className="h-9 border-[#E5E5E3] font-mono text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cicd-notes" className="text-xs font-semibold text-[#1F1F1F]">
            Notes
          </Label>
          <Textarea
            id="cicd-notes"
            rows={3}
            placeholder="Branch rules, env setup, CI checks..."
            value={data.pipelineNotes}
            onChange={(e) => onChange({ ...data, pipelineNotes: e.target.value })}
            className="border-[#E5E5E3] text-xs"
          />
        </div>
      </div>
    </div>
  );
}
