'use client';

import { CheckSquare, Sparkles, Square } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { MATTE_CHECKED_CARD } from '@/lib/ui/tones';
import type { UiUxAuditPayload } from '@/types/database';

interface UiUxAuditToolProps {
  value: UiUxAuditPayload | undefined;
  onChange: (next: UiUxAuditPayload) => void;
}

const ISO_ITEMS: { id: string; label: string; detail: string }[] = [
  {
    id: 'iso_usability',
    label: 'Usability',
    detail: 'Core flows are clear without docs.',
  },
  {
    id: 'iso_accessibility',
    label: 'Accessibility (WCAG AA)',
    detail: 'Contrast >= 4.5:1, semantic HTML, keyboard nav.',
  },
  {
    id: 'iso_aesthetics',
    label: 'Aesthetics',
    detail: 'Consistent spacing, restrained colors, clear type.',
  },
  {
    id: 'iso_error_protection',
    label: 'Error Protection',
    detail: 'Inline validation and confirm guards on deletes.',
  },
];

const LAWS_OF_UX_ITEMS: { id: string; label: string; detail: string }[] = [
  {
    id: 'ux_jakobs',
    label: "Jakob's Law",
    detail: 'Familiar sidebar + header workspace layout.',
  },
  {
    id: 'ux_hicks',
    label: "Hick's Law",
    detail: 'Focused options and one primary CTA.',
  },
  {
    id: 'ux_millers',
    label: "Miller's Law",
    detail: '2–4 steps per phase.',
  },
  {
    id: 'ux_fitts',
    label: "Fitts's Law",
    detail: 'Clear, easy-to-click primary targets.',
  },
  {
    id: 'ux_murphys',
    label: "Murphy's Law",
    detail: 'Clear error, empty, and retry states.',
  },
  {
    id: 'ux_affordances',
    label: 'Affordances & Signifiers',
    detail: 'Interactive controls show clear hover/lock cues.',
  },
];

const ALL_AUDIT_ITEMS = [...ISO_ITEMS, ...LAWS_OF_UX_ITEMS];

export function UiUxAuditTool({ value, onChange }: UiUxAuditToolProps) {
  const data: UiUxAuditPayload = {
    checks: value?.checks ?? {},
    notes: value?.notes ?? '',
  };

  const checkedCount = ALL_AUDIT_ITEMS.filter((item) => Boolean(data.checks[item.id])).length;
  const scorePct = Math.round((checkedCount / ALL_AUDIT_ITEMS.length) * 100);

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
      {/* Live Score Header */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
            <Sparkles className="size-4 text-cyan-600" />
            UI/UX Audit
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-semibold tracking-tight text-[#1F1F1F] tabular-nums">{scorePct}%</span>
            <span className="rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 py-0.5 text-[11px] font-medium text-[#6B6B68] tabular-nums">
              {checkedCount}/{ALL_AUDIT_ITEMS.length} passed
            </span>
          </div>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EFEFEC]">
          <div
            className={cn(
              'h-full rounded-full transition-all',
              scorePct >= 80 ? 'bg-[#228564]' : scorePct >= 50 ? 'bg-[#1F7F91]' : 'bg-[#A86A24]'
            )}
            style={{ width: `${scorePct}%` }}
          />
        </div>
      </div>

      {/* ISO/IEC 25010:2023 */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#6B6B68]">
          ISO/IEC 25010:2023 Interaction Capability
        </h4>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {ISO_ITEMS.map((item) => {
            const checked = Boolean(data.checks[item.id]);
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
      </div>

      {/* Laws of UX */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#6B6B68]">
          Laws of UX Verification
        </h4>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {LAWS_OF_UX_ITEMS.map((item) => {
            const checked = Boolean(data.checks[item.id]);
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

        <div className="mt-4 space-y-1.5 border-t border-[#E5E5E3] pt-4">
          <Label htmlFor="uiux-notes" className="text-xs font-semibold text-[#1F1F1F]">
            Notes
          </Label>
          <Textarea
            id="uiux-notes"
            rows={3}
            placeholder="Spacing, contrast, or layout fixes..."
            value={data.notes}
            onChange={(e) => onChange({ ...data, notes: e.target.value })}
            className="border-[#E5E5E3] text-xs"
          />
        </div>
      </div>
    </div>
  );
}
