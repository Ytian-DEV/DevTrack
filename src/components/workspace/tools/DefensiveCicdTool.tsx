'use client';

import { CheckSquare, GitBranch, ShieldCheck, Square } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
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
    title: 'Defensive Programming Guardrails',
    items: [
      {
        id: 'type_checking',
        label: 'Strict Type Checking (tsc --noEmit)',
        detail: 'Zero implicit any or suppressed type errors across server/client boundaries.',
      },
      {
        id: 'input_validation',
        label: 'Input Validation (RegEx / Schema)',
        detail: 'Sanitize filenames, URLs, emails, and numeric bounds before persistence.',
      },
      {
        id: 'assertions',
        label: 'Precondition Assertions & Guards',
        detail: 'Fail fast on missing auth sessions, invalid state transitions, or null IDs.',
      },
      {
        id: 'output_encoding',
        label: 'Safe Output Encoding & XSS Hygiene',
        detail: 'Never inject unsanitized HTML; rely on React escaping and CSP-safe rendering.',
      },
      {
        id: 'error_recovery',
        label: 'Graceful Error Recovery & Retry',
        detail: 'Surface actionable inline errors and retry hooks when network/DB calls fail.',
      },
    ],
  },
  {
    title: 'Git Flow & CI/CD Pipeline',
    items: [
      {
        id: 'git_flow',
        label: 'Git Flow Branch Protection',
        detail: 'Protected main branch; active development on develop + feature/* / fix/* branches.',
      },
      {
        id: 'ci_pipeline',
        label: 'Automated CI/CD Pipeline',
        detail: 'Automated lint, typecheck, production build, and preview deployment checks.',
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
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <ShieldCheck className="size-4 text-emerald-600" />
              Engineering &amp; CI/CD Readiness
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Verify defensive coding practices and continuous integration gates before QA handoff.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-2xl font-semibold text-[#1F1F1F]">{scorePct}%</span>
            <span className="rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-[11px] text-[#6B6B68]">
              {checkedCount}/{ALL_ITEMS.length} verified
            </span>
          </div>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EFEFEC]">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all"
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
            Repository / CI Workflow URL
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
            Build, Secret Management &amp; Deployment Notes
          </Label>
          <Textarea
            id="cicd-notes"
            rows={3}
            placeholder="Document branch rules, Vercel environment scopes, and static analysis checks..."
            value={data.pipelineNotes}
            onChange={(e) => onChange({ ...data, pipelineNotes: e.target.value })}
            className="border-[#E5E5E3] text-xs"
          />
        </div>
      </div>
    </div>
  );
}
