'use client';

import { BookText, CheckSquare, Rocket, Square } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { RolloutDocsPayload, RolloutStrategyType } from '@/types/database';

interface RolloutDocsToolProps {
  value: RolloutDocsPayload | undefined;
  onChange: (next: RolloutDocsPayload) => void;
}

const STRATEGIES: {
  value: RolloutStrategyType;
  title: string;
  badge: string;
  description: string;
}[] = [
  {
    value: 'direct',
    title: 'Direct Cutover',
    badge: 'Fastest · Higher Risk',
    description: 'Immediate switch to the new system on launch day. Ideal for greenfield apps.',
  },
  {
    value: 'parallel',
    title: 'Parallel Run',
    badge: 'Safest · Higher Effort',
    description: 'Legacy and new systems run side by side until output parity is confirmed.',
  },
  {
    value: 'phased',
    title: 'Phased / Canary Rollout',
    badge: 'Recommended',
    description: 'Gradual cohort rollout (beta users → full production) with rollback checkpoints.',
  },
];

const SYSTEM_DOCS_ITEMS = [
  { id: 'sys_arch', label: 'Architecture & Component Topology documented' },
  { id: 'sys_api', label: 'API Routes, Auth Flow & Error Contracts documented' },
  { id: 'sys_db', label: 'Database Schema, ERD, Migrations & RLS policies documented' },
  { id: 'sys_env', label: 'Environment Variables, Deployment & Rollback Runbook verified' },
];

const USER_DOCS_ITEMS = [
  { id: 'usr_oob', label: 'Out-of-the-Box Setup & Onboarding quickstart guide' },
  { id: 'usr_io', label: 'Input / Output Operations & Core Workflows manual' },
  { id: 'usr_errors', label: 'Error Handling, FAQ & Troubleshooting reference' },
  { id: 'usr_training', label: 'Admin & End-User Training walkthroughs prepared' },
];

export function RolloutDocsTool({ value, onChange }: RolloutDocsToolProps) {
  const data: RolloutDocsPayload = {
    strategy: value?.strategy ?? 'phased',
    tradeOffNotes: value?.tradeOffNotes ?? '',
    systemDocs: value?.systemDocs ?? {},
    userDocs: value?.userDocs ?? {},
  };

  function toggleDoc(group: 'systemDocs' | 'userDocs', id: string) {
    onChange({
      ...data,
      [group]: {
        ...data[group],
        [id]: !data[group][id],
      },
    });
  }

  return (
    <div className="space-y-6">
      {/* 1. Installation Strategy */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-3 flex items-center gap-2">
          <Rocket className="size-4 text-rose-600" />
          <h3 className="text-sm font-semibold text-[#1F1F1F]">1. Installation &amp; Rollout Strategy</h3>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {STRATEGIES.map((opt) => {
            const active = data.strategy === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ ...data, strategy: opt.value })}
                className={cn(
                  'flex flex-col items-start rounded-xl border p-3.5 text-left transition-all',
                  active
                    ? 'border-[#1F1F1F] bg-[#F7F7F5] ring-1 ring-[#1F1F1F]'
                    : 'border-[#E5E5E3] bg-[#FFFFFF] hover:bg-[#F7F7F5]/60'
                )}
              >
                <span className="font-mono text-[10px] text-[#6B6B68]">{opt.badge}</span>
                <span className="mt-1 text-xs font-semibold text-[#1F1F1F]">{opt.title}</span>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#6B6B68]">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-4 space-y-1.5">
          <Label htmlFor="rollout-tradeoffs" className="text-xs font-medium text-[#1F1F1F]">
            Cutover Plan, Rollback Trigger &amp; Trade-Off Notes
          </Label>
          <Textarea
            id="rollout-tradeoffs"
            rows={2}
            placeholder="Describe cohort stages, smoke test checks, and rollback criteria..."
            value={data.tradeOffNotes}
            onChange={(e) => onChange({ ...data, tradeOffNotes: e.target.value })}
            className="border-[#E5E5E3] text-xs"
          />
        </div>
      </div>

      {/* 2. System & User Documentation Checklists */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
            <BookText className="size-4" />
            2. System Documentation
          </h3>
          <div className="space-y-2">
            {SYSTEM_DOCS_ITEMS.map((item) => {
              const checked = Boolean(data.systemDocs[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleDoc('systemDocs', item.id)}
                  className={cn(
                    'flex w-full items-start gap-2.5 rounded-lg border p-3 text-left text-xs transition-colors',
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
                  <span className="text-[#1F1F1F]">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
            <BookText className="size-4" />
            3. User Documentation &amp; Training
          </h3>
          <div className="space-y-2">
            {USER_DOCS_ITEMS.map((item) => {
              const checked = Boolean(data.userDocs[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleDoc('userDocs', item.id)}
                  className={cn(
                    'flex w-full items-start gap-2.5 rounded-lg border p-3 text-left text-xs transition-colors',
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
                  <span className="text-[#1F1F1F]">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
