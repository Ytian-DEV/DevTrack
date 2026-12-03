'use client';

import { CheckSquare, Flag, Square } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { ClosurePostmortemPayload } from '@/types/database';

interface ClosurePostmortemToolProps {
  value: ClosurePostmortemPayload | undefined;
  onChange: (next: ClosurePostmortemPayload) => void;
}

const CLOSURE_ITEMS = [
  {
    id: 'finalize_deliverables',
    label: 'Finalize Deliverables',
    detail: 'Verify all v1.0 code, tests, and artifacts are accepted by stakeholders.',
  },
  {
    id: 'archive_documents',
    label: 'Archive Documents',
    detail: 'Export final SDLC Markdown/PDF report and store diagrams in project-assets.',
  },
  {
    id: 'communicate_closure',
    label: 'Communicate Closure',
    detail: 'Notify sponsors, clients, or instructors of formal v1.0 completion.',
  },
  {
    id: 'release_resources',
    label: 'Release Resources',
    detail: 'Close sprint boards, rotate temporary tokens, and transition to Maintenance.',
  },
];

export function ClosurePostmortemTool({ value, onChange }: ClosurePostmortemToolProps) {
  const data: ClosurePostmortemPayload = {
    checklist: value?.checklist ?? {},
    signOffBy: value?.signOffBy ?? '',
    signOffDate: value?.signOffDate ?? '',
    wentWell: value?.wentWell ?? '',
    didntGoWell: value?.didntGoWell ?? '',
    keyTakeaways: value?.keyTakeaways ?? '',
  };

  const checkedCount = CLOSURE_ITEMS.filter((i) => Boolean(data.checklist[i.id])).length;

  function toggleItem(id: string) {
    onChange({
      ...data,
      checklist: {
        ...data.checklist,
        [id]: !data.checklist[id],
      },
    });
  }

  return (
    <div className="space-y-6">
      {/* 1. Closure Checklist */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <Flag className="size-4 text-rose-600" />
              1. Formal Project Closure Checklist
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Complete handoff tasks and record final project sign-off.
            </p>
          </div>
          <span className="rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-[11px] text-[#1F1F1F]">
            {checkedCount} / {CLOSURE_ITEMS.length} completed
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {CLOSURE_ITEMS.map((item) => {
            const checked = Boolean(data.checklist[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleItem(item.id)}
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
                  <p className="text-xs font-semibold text-[#1F1F1F]">{item.label}</p>
                  <p className="mt-0.5 text-[11px] text-[#6B6B68]">{item.detail}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid gap-3 border-t border-[#E5E5E3] pt-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="closure-signoff" className="text-[11px] text-[#6B6B68]">
              Final Acceptance Sign-Off By
            </Label>
            <Input
              id="closure-signoff"
              value={data.signOffBy}
              onChange={(e) => onChange({ ...data, signOffBy: e.target.value })}
              placeholder="Client / Sponsor / Capstone Panel"
              className="h-8 border-[#E5E5E3] text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="closure-date" className="text-[11px] text-[#6B6B68]">
              Closure Date
            </Label>
            <Input
              id="closure-date"
              type="date"
              value={data.signOffDate}
              onChange={(e) => onChange({ ...data, signOffDate: e.target.value })}
              className="h-8 border-[#E5E5E3] font-mono text-xs"
            />
          </div>
        </div>
      </div>

      {/* 2. Blameless Postmortem */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#1F1F1F]">
          2. Postmortem &amp; Lessons Learned
        </h3>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="pm-well" className="text-xs font-medium text-emerald-800">
              What Went Well
            </Label>
            <Textarea
              id="pm-well"
              rows={4}
              placeholder="Practices, architecture choices, or collaboration habits that accelerated delivery..."
              value={data.wentWell}
              onChange={(e) => onChange({ ...data, wentWell: e.target.value })}
              className="border-[#E5E5E3] bg-emerald-50/20 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pm-didnt" className="text-xs font-medium text-amber-800">
              What Didn&apos;t Go Well
            </Label>
            <Textarea
              id="pm-didnt"
              rows={4}
              placeholder="Bottlenecks, estimation misses, or late-discovered blockers..."
              value={data.didntGoWell}
              onChange={(e) => onChange({ ...data, didntGoWell: e.target.value })}
              className="border-[#E5E5E3] bg-amber-50/20 text-xs"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pm-takeaways" className="text-xs font-medium text-[#1F1F1F]">
            Key Takeaways &amp; Process Improvements
          </Label>
          <Textarea
            id="pm-takeaways"
            rows={3}
            placeholder="Concrete changes to carry into future sprints and v2.0..."
            value={data.keyTakeaways}
            onChange={(e) => onChange({ ...data, keyTakeaways: e.target.value })}
            className="border-[#E5E5E3] text-xs"
          />
        </div>
      </div>
    </div>
  );
}
