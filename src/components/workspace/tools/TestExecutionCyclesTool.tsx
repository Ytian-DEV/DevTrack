'use client';

import { RefreshCw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type {
  TestCycleProgressStatus,
  TestExecutionCycleEntry,
  TestExecutionPayload,
} from '@/types/database';

interface TestExecutionCyclesToolProps {
  value: TestExecutionPayload | undefined;
  onChange: (next: TestExecutionPayload) => void;
}

const DEFAULT_CYCLES: TestExecutionCycleEntry[] = [
  {
    key: 'early_look',
    label: 'Early Look',
    description: 'Pre-alpha check on core flows.',
    status: 'not_started',
    executedDate: '',
    notes: '',
  },
  {
    key: 'first_pass',
    label: 'First Pass',
    description: 'Full functional sweep.',
    status: 'not_started',
    executedDate: '',
    notes: '',
  },
  {
    key: 'second_pass',
    label: 'Second Pass',
    description: 'Re-test after initial bug fixes.',
    status: 'not_started',
    executedDate: '',
    notes: '',
  },
  {
    key: 'regression',
    label: 'Regression',
    description: 'Check existing flows after changes.',
    status: 'not_started',
    executedDate: '',
    notes: '',
  },
  {
    key: 'smoke',
    label: 'Smoke',
    description: 'Quick post-build health check.',
    status: 'not_started',
    executedDate: '',
    notes: '',
  },
  {
    key: 'sanity',
    label: 'Sanity',
    description: 'Focused check on a specific fix.',
    status: 'not_started',
    executedDate: '',
    notes: '',
  },
  {
    key: 'uat',
    label: 'UAT (Alpha / Beta)',
    description: 'User and stakeholder acceptance sign-off.',
    status: 'not_started',
    executedDate: '',
    notes: '',
  },
];

const STATUS_STYLE: Record<TestCycleProgressStatus, string> = {
  not_started: 'border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68]',
  in_progress: 'border-amber-200 bg-amber-50 text-amber-800',
  passed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  failed: 'border-red-200 bg-red-50 text-red-700',
};

export function TestExecutionCyclesTool({
  value,
  onChange,
}: TestExecutionCyclesToolProps) {
  const cycles: TestExecutionCycleEntry[] =
    value?.cycles && value.cycles.length > 0 ? value.cycles : DEFAULT_CYCLES;

  const passedCount = cycles.filter((c) => c.status === 'passed').length;

  function updateCycle(key: string, patch: Partial<TestExecutionCycleEntry>) {
    onChange({
      cycles: cycles.map((c) => (c.key === key ? { ...c, ...patch } : c)),
    });
  }

  return (
    <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
          <RefreshCw className="size-4" />
          Test Cycles
        </h3>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700">
          {passedCount} / {cycles.length} passed
        </span>
      </div>

      <div className="space-y-3">
        {cycles.map((cycle) => (
          <div
            key={cycle.key}
            className="rounded-xl border border-[#E5E5E3] bg-[#F7F7F5]/40 p-3.5"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#1F1F1F]">{cycle.label}</span>
                  <span
                    className={cn(
                      'rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize',
                      STATUS_STYLE[cycle.status]
                    )}
                  >
                    {cycle.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#6B6B68]">{cycle.description}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Input
                  type="date"
                  value={cycle.executedDate}
                  onChange={(e) => updateCycle(cycle.key, { executedDate: e.target.value })}
                  className="h-8 w-36 border-[#E5E5E3] bg-[#FFFFFF] font-mono text-xs"
                />
                <Select
                  value={cycle.status}
                  onValueChange={(v) =>
                    v && updateCycle(cycle.key, { status: v as TestCycleProgressStatus })
                  }
                >
                  <SelectTrigger className="h-8 w-32 border-[#E5E5E3] bg-[#FFFFFF] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="not_started">Not Started</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="passed">Passed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Input
              value={cycle.notes}
              onChange={(e) => updateCycle(cycle.key, { notes: e.target.value })}
              placeholder="Notes or build tag..."
              className="mt-2.5 h-8 border-[#E5E5E3] bg-[#FFFFFF] text-xs"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
