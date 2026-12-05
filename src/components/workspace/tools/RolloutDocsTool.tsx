'use client';

import { BookText, CheckSquare, Rocket, Square } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { MATTE_CHECKED_CARD } from '@/lib/ui/tones';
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
    badge: 'Fast · Higher Risk',
    description: 'Immediate switch on launch day.',
  },
  {
    value: 'parallel',
    title: 'Parallel Run',
    badge: 'Safe · Higher Effort',
    description: 'Old and new run side by side.',
  },
  {
    value: 'phased',
    title: 'Phased / Canary',
    badge: 'Recommended',
    description: 'Gradual rollout with rollback points.',
  },
];

const SYSTEM_DOCS_ITEMS = [
  { id: 'sys_arch', label: 'Architecture & topology' },
  { id: 'sys_api', label: 'API routes & auth flow' },
  { id: 'sys_db', label: 'Database schema & RLS' },
  { id: 'sys_env', label: 'Env vars & rollback runbook' },
];

const USER_DOCS_ITEMS = [
  { id: 'usr_oob', label: 'Setup & quickstart guide' },
  { id: 'usr_io', label: 'Core workflows manual' },
  { id: 'usr_errors', label: 'FAQ & troubleshooting' },
  { id: 'usr_training', label: 'User & admin walkthroughs' },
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
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-3 flex items-center gap-2">
          <Rocket className="size-4 text-[var(--status-danger)]" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">1. Rollout Strategy</h3>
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
                    ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)] ring-1 ring-[var(--accent-primary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] hover:bg-[var(--bg-subtle)] active:bg-[var(--border-default)]'
                )}
              >
                <span className="text-[10px] font-medium text-[var(--text-secondary)]">{opt.badge}</span>
                <span className="mt-1 text-xs font-semibold text-[var(--text-primary)]">{opt.title}</span>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-4 space-y-1.5">
          <Label htmlFor="rollout-tradeoffs" className="text-xs font-medium text-[var(--text-primary)]">
            Rollout &amp; Rollback Notes
          </Label>
          <Textarea
            id="rollout-tradeoffs"
            rows={2}
            placeholder="Rollout stages, smoke checks, rollback criteria..."
            value={data.tradeOffNotes}
            onChange={(e) => onChange({ ...data, tradeOffNotes: e.target.value })}
            className="border-[var(--border-default)] text-xs"
          />
        </div>
      </div>

      {/* 2. System & User Documentation Checklists */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <BookText className="size-4" />
            2. System Docs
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
                      ? MATTE_CHECKED_CARD
                      : 'border-[var(--border-default)] bg-[var(--bg-subtle)]/50 hover:border-[var(--border-default)] hover:bg-[var(--bg-subtle)] active:bg-[var(--border-default)]'
                  )}
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 size-4 shrink-0 text-[var(--status-success)]" />
                  ) : (
                    <Square className="mt-0.5 size-4 shrink-0 text-[var(--text-secondary)]" />
                  )}
                  <span className="text-[var(--text-primary)]">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <BookText className="size-4" />
            3. User Docs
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
                      ? MATTE_CHECKED_CARD
                      : 'border-[var(--border-default)] bg-[var(--bg-subtle)]/50 hover:border-[var(--border-default)] hover:bg-[var(--bg-subtle)] active:bg-[var(--border-default)]'
                  )}
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 size-4 shrink-0 text-[var(--status-success)]" />
                  ) : (
                    <Square className="mt-0.5 size-4 shrink-0 text-[var(--text-secondary)]" />
                  )}
                  <span className="text-[var(--text-primary)]">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
