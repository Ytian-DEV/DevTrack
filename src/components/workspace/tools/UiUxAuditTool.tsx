'use client';

import { CheckSquare, Sparkles, Square } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { UiUxAuditPayload } from '@/types/database';

interface UiUxAuditToolProps {
  value: UiUxAuditPayload | undefined;
  onChange: (next: UiUxAuditPayload) => void;
}

const ISO_ITEMS: { id: string; label: string; detail: string }[] = [
  {
    id: 'iso_usability',
    label: 'Usability & Learnability',
    detail: 'First-time users can navigate core flows without external documentation.',
  },
  {
    id: 'iso_accessibility',
    label: 'Accessibility (WCAG AA)',
    detail: 'Sufficient color contrast (>= 4.5:1), semantic landmarks, and keyboard navigation.',
  },
  {
    id: 'iso_aesthetics',
    label: 'User Interface Aesthetics',
    detail: 'Consistent spacing, restrained palette, and crisp typographic hierarchy.',
  },
  {
    id: 'iso_error_protection',
    label: 'User Error Protection',
    detail: 'Inline validation, strict-gating guidance, and confirmation before destructive edits.',
  },
];

const LAWS_OF_UX_ITEMS: { id: string; label: string; detail: string }[] = [
  {
    id: 'ux_jakobs',
    label: "Jakob's Law",
    detail: 'Uses familiar workspace conventions (left stepper sidebar + top progress header).',
  },
  {
    id: 'ux_hicks',
    label: "Hick's Law",
    detail: 'Reduces decision paralysis by surfacing focused actions and one primary CTA.',
  },
  {
    id: 'ux_millers',
    label: "Miller's Law",
    detail: 'Chunks complex SDLC phases into bite-sized step cards (2–4 steps per phase).',
  },
  {
    id: 'ux_fitts',
    label: "Fitts's Law",
    detail: 'Key action buttons and navigation targets are sized and positioned for effortless clicks.',
  },
  {
    id: 'ux_murphys',
    label: "Murphy's Law",
    detail: 'Anticipates invalid inputs, failed saves, and empty states with clear recovery paths.',
  },
  {
    id: 'ux_affordances',
    label: 'Affordances & Signifiers',
    detail: 'Interactive controls look clickable (hover states, lock icons, status badges).',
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
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <Sparkles className="size-4 text-cyan-600" />
              UI/UX Design Audit Score
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Evaluated against ISO/IEC 25010:2023 Interaction Capability and Laws of UX.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-2xl font-semibold text-[#1F1F1F]">{scorePct}%</span>
            <span className="rounded-full border border-[#E5E5E3] bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-[11px] text-[#6B6B68]">
              {checkedCount}/{ALL_AUDIT_ITEMS.length} passed
            </span>
          </div>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EFEFEC]">
          <div
            className={cn(
              'h-full rounded-full transition-all',
              scorePct >= 80 ? 'bg-emerald-600' : scorePct >= 50 ? 'bg-cyan-600' : 'bg-amber-500'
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

        <div className="mt-4 space-y-1.5 border-t border-[#E5E5E3] pt-4">
          <Label htmlFor="uiux-notes" className="text-xs font-semibold text-[#1F1F1F]">
            Design Tokens, Wireframe &amp; Accessibility Remediation Notes
          </Label>
          <Textarea
            id="uiux-notes"
            rows={3}
            placeholder="Record typography scale, responsive breakpoints, or audit fixes..."
            value={data.notes}
            onChange={(e) => onChange({ ...data, notes: e.target.value })}
            className="border-[#E5E5E3] text-xs"
          />
        </div>
      </div>
    </div>
  );
}
