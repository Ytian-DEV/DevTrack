'use client';

import { useMemo } from 'react';
import { Calculator, Cpu, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  calculateFpaEffort,
  COCOMO_COEFFICIENTS,
  DEFAULT_FPA_DATA,
  FPA_WEIGHTS,
} from '@/lib/sdlc/fpa';
import type {
  CocomoMode,
  FpaComplexity,
  FpaComponentKey,
  FpaEstimatorPayload,
} from '@/types/database';

interface FpaEstimatorToolProps {
  value: FpaEstimatorPayload | undefined;
  onChange: (next: FpaEstimatorPayload) => void;
}

export function FpaEstimatorTool({ value, onChange }: FpaEstimatorToolProps) {
  const data: FpaEstimatorPayload = useMemo(
    () => ({
      rows:
        value?.rows && value.rows.length === 5
          ? value.rows
          : DEFAULT_FPA_DATA.rows,
      tdi: value?.tdi ?? DEFAULT_FPA_DATA.tdi,
      hoursPerFp: value?.hoursPerFp ?? DEFAULT_FPA_DATA.hoursPerFp,
      cocomoMode: value?.cocomoMode ?? DEFAULT_FPA_DATA.cocomoMode,
      locPerFp: value?.locPerFp ?? DEFAULT_FPA_DATA.locPerFp,
    }),
    [value]
  );

  const result = useMemo(() => calculateFpaEffort(data), [data]);

  function updateRow(
    key: FpaComponentKey,
    patch: Partial<{
      optimistic: number;
      likely: number;
      pessimistic: number;
      complexity: FpaComplexity;
    }>
  ) {
    onChange({
      ...data,
      rows: data.rows.map((r) => (r.key === key ? { ...r, ...patch } : r)),
    });
  }

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Function Points
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            {result.adjustedFp.toFixed(1)}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
            UFP {result.ufp.toFixed(1)} × VAF {result.vaf.toFixed(2)}
          </p>
        </div>

        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Effort (Hours)
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--accent-primary)] tabular-nums">
            {Math.round(result.personHours)} h
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)] tabular-nums">
            {data.hoursPerFp} hrs / FP
          </p>
        </div>

        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Person-Days
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            {result.personDays.toFixed(1)} d
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)] tabular-nums">8 hrs / day</p>
        </div>

        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Person-Months
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            {result.personMonths.toFixed(2)} pm
          </p>
          <p className="mt-1 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
            COCOMO: {result.cocomoMonths.toFixed(2)} pm
          </p>
        </div>
      </div>

      {/* Interactive FPA PERT + Complexity Table */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Calculator className="size-4" />
              Function Point Analysis
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              PERT: <code className="font-mono">(O + 4M + P) / 6</code>
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange(DEFAULT_FPA_DATA)}
            className="h-8 border-[var(--border-default)] text-xs"
          >
            <RotateCcw className="size-3.5" />
            Sample
          </Button>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="border-b border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-3 py-2 font-medium">Component</th>
                <th className="w-24 px-2 py-2 text-right font-medium tabular-nums">Opt (O)</th>
                <th className="w-24 px-2 py-2 text-right font-medium tabular-nums">Likely (M)</th>
                <th className="w-24 px-2 py-2 text-right font-medium tabular-nums">Pess (P)</th>
                <th className="w-24 px-2 py-2 text-right font-medium tabular-nums">Exp</th>
                <th className="w-36 px-3 py-2 font-medium">Complexity</th>
                <th className="w-24 px-3 py-2 text-right font-medium tabular-nums">Row UFP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {data.rows.map((row) => {
                const meta = FPA_WEIGHTS[row.key];
                const calc = result.rows.find((r) => r.key === row.key)!;
                return (
                  <tr key={row.key} className="bg-[var(--bg-surface)]">
                    <td className="px-3 py-2.5">
                      <p className="font-medium text-[var(--text-primary)]">{meta.label}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">{meta.description}</p>
                    </td>
                    <td className="px-2 py-2.5">
                      <Input
                        type="number"
                        min={0}
                        value={row.optimistic}
                        onChange={(e) =>
                          updateRow(row.key, { optimistic: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="h-8 border-[var(--border-default)] text-right font-mono text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-2 py-2.5">
                      <Input
                        type="number"
                        min={0}
                        value={row.likely}
                        onChange={(e) =>
                          updateRow(row.key, { likely: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="h-8 border-[var(--border-default)] text-right font-mono text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-2 py-2.5">
                      <Input
                        type="number"
                        min={0}
                        value={row.pessimistic}
                        onChange={(e) =>
                          updateRow(row.key, { pessimistic: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="h-8 border-[var(--border-default)] text-right font-mono text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono text-[var(--text-secondary)] tabular-nums">
                      {calc.expectedCount.toFixed(1)}
                    </td>
                    <td className="px-3 py-2.5">
                      <Select
                        value={row.complexity}
                        onValueChange={(v) => v && updateRow(row.key, { complexity: v as FpaComplexity })}
                      >
                        <SelectTrigger className="h-8 w-full border-[var(--border-default)] text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low (×{meta.weights.low})</SelectItem>
                          <SelectItem value="average">Average (×{meta.weights.average})</SelectItem>
                          <SelectItem value="high">High (×{meta.weights.high})</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                      {calc.ufp.toFixed(1)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* VAF & Basic COCOMO Parameters */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex items-center gap-2">
          <Cpu className="size-4 text-[var(--text-primary)]" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            VAF &amp; COCOMO
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="fpa-tdi" className="text-xs font-medium text-[var(--text-primary)]">
              TDI (0–70) → VAF {result.vaf.toFixed(2)}
            </Label>
            <Input
              id="fpa-tdi"
              type="number"
              min={0}
              max={70}
              value={data.tdi}
              onChange={(e) =>
                onChange({
                  ...data,
                  tdi: Math.max(0, Math.min(70, Number(e.target.value) || 0)),
                })
              }
              className="h-9 border-[var(--border-default)] font-mono text-xs tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fpa-hours" className="text-xs font-medium text-[var(--text-primary)]">
              Productivity (Hours / FP)
            </Label>
            <Input
              id="fpa-hours"
              type="number"
              min={1}
              max={100}
              value={data.hoursPerFp}
              onChange={(e) =>
                onChange({
                  ...data,
                  hoursPerFp: Math.max(1, Number(e.target.value) || 8),
                })
              }
              className="h-9 border-[var(--border-default)] font-mono text-xs tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[var(--text-primary)]">Basic COCOMO Mode</Label>
            <Select
              value={data.cocomoMode}
              onValueChange={(v) => v && onChange({ ...data, cocomoMode: v as CocomoMode })}
            >
              <SelectTrigger className="h-9 w-full border-[var(--border-default)] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(COCOMO_COEFFICIENTS).map(([key, item]) => (
                  <SelectItem key={key} value={key}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fpa-loc" className="text-xs font-medium text-[var(--text-primary)]">
              Backfiring (LOC / FP)
            </Label>
            <Input
              id="fpa-loc"
              type="number"
              min={10}
              max={300}
              value={data.locPerFp}
              onChange={(e) =>
                onChange({
                  ...data,
                  locPerFp: Math.max(10, Number(e.target.value) || 53),
                })
              }
              className="h-9 border-[var(--border-default)] font-mono text-xs tabular-nums"
            />
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3 font-mono text-xs text-[var(--text-primary)] tabular-nums">
          COCOMO Formula: E = {result.cocomoA} × ({result.kloc.toFixed(2)} KLOC) ^ {result.cocomoB} ={' '}
          <strong>{result.cocomoMonths.toFixed(2)} Person-Months</strong> ({Math.round(result.cocomoDays)} days ·{' '}
          {Math.round(result.cocomoHours)} hrs)
        </div>
      </div>
    </div>
  );
}
