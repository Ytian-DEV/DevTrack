'use client';

import { CheckSquare, Flag, Square } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { MATTE_CHECKED_CARD } from '@/lib/ui/tones';
import type { ClosurePostmortemPayload } from '@/types/database';

interface ClosurePostmortemToolProps {
  value: ClosurePostmortemPayload | undefined;
  onChange: (next: ClosurePostmortemPayload) => void;
}

const CLOSURE_ITEMS = [
  {
    id: 'finalize_deliverables',
    label: 'Finalize Deliverables',
    detail: 'Confirm v1.0 code, tests, and docs are accepted.',
  },
  {
    id: 'archive_documents',
    label: 'Archive Documents',
    detail: 'Export report and save final diagrams.',
  },
  {
    id: 'communicate_closure',
    label: 'Communicate Closure',
    detail: 'Notify sponsors and stakeholders of v1.0 completion.',
  },
  {
    id: 'release_resources',
    label: 'Release Resources',
    detail: 'Close sprint boards and hand off to maintenance.',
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
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
            <Flag className="size-4 text-rose-600" />
            1. Closure Checklist
          </h3>
          <span className="rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 py-0.5 text-[11px] font-medium text-[#1F1F1F] tabular-nums">
            {checkedCount} / {CLOSURE_ITEMS.length}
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

        <div className="mt-4 grid gap-3 border-t border-[#E5E5E3] pt-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="closure-signoff" className="text-[11px] text-[#6B6B68]">
              Signed Off By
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
              className="h-8 border-[#E5E5E3] font-mono text-xs tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* 2. Blameless Postmortem */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#1F1F1F]">
          2. Postmortem
        </h3>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="pm-well" className="inline-block rounded bg-[#228564] px-2 py-0.5 text-xs font-medium text-white">
              What Went Well
            </Label>
            <Textarea
              id="pm-well"
              rows={4}
              placeholder="What worked well..."
              value={data.wentWell}
              onChange={(e) => onChange({ ...data, wentWell: e.target.value })}
              className="border-[#E5E5E3] bg-[#FFFFFF] text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pm-didnt" className="inline-block rounded bg-[#A86A24] px-2 py-0.5 text-xs font-medium text-white">
              What Didn&apos;t Go Well
            </Label>
            <Textarea
              id="pm-didnt"
              rows={4}
              placeholder="Blockers or misses..."
              value={data.didntGoWell}
              onChange={(e) => onChange({ ...data, didntGoWell: e.target.value })}
              className="border-[#E5E5E3] bg-[#FFFFFF] text-xs"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pm-takeaways" className="text-xs font-medium text-[#1F1F1F]">
            Takeaways
          </Label>
          <Textarea
            id="pm-takeaways"
            rows={3}
            placeholder="Changes for v2.0..."
            value={data.keyTakeaways}
            onChange={(e) => onChange({ ...data, keyTakeaways: e.target.value })}
            className="border-[#E5E5E3] text-xs"
          />
        </div>
      </div>
    </div>
  );
}
