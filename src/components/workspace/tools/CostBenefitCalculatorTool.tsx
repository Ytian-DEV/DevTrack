'use client';

import { useMemo } from 'react';
import { Calculator, Plus, RotateCcw, Trash2, TrendingUp } from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  calculateCostBenefit,
  DEFAULT_COST_BENEFIT_DATA,
  formatCurrency,
} from '@/lib/sdlc/financials';
import { nextClientId } from '@/lib/sdlc/id';
import { cn } from '@/lib/utils';
import { MATTE_DELETE_BTN } from '@/lib/ui/tones';
import type { CashFlowItem, CostBenefitPayload } from '@/types/database';

interface CostBenefitCalculatorToolProps {
  value: CostBenefitPayload | undefined;
  onChange: (next: CostBenefitPayload) => void;
}

const YEAR_HEADERS = ['Yr 0', 'Yr 1', 'Yr 2', 'Yr 3', 'Yr 4', 'Yr 5'];

export function CostBenefitCalculatorTool({
  value,
  onChange,
}: CostBenefitCalculatorToolProps) {
  const data: CostBenefitPayload = useMemo(
    () => ({
      discountRate: value?.discountRate ?? DEFAULT_COST_BENEFIT_DATA.discountRate,
      inflows:
        value?.inflows && value.inflows.length > 0
          ? value.inflows
          : DEFAULT_COST_BENEFIT_DATA.inflows,
      outflows:
        value?.outflows && value.outflows.length > 0
          ? value.outflows
          : DEFAULT_COST_BENEFIT_DATA.outflows,
    }),
    [value]
  );

  const summary = useMemo(() => calculateCostBenefit(data), [data]);

  function updateDiscountRate(rate: number) {
    onChange({
      ...data,
      discountRate: Math.max(0, Math.min(100, rate)),
    });
  }

  function updateRowLabel(kind: 'inflows' | 'outflows', id: string, label: string) {
    onChange({
      ...data,
      [kind]: data[kind].map((row) => (row.id === id ? { ...row, label } : row)),
    });
  }

  function updateRowYear(
    kind: 'inflows' | 'outflows',
    id: string,
    yearIndex: number,
    amount: number
  ) {
    onChange({
      ...data,
      [kind]: data[kind].map((row) => {
        if (row.id !== id) return row;
        const nextYears = [...row.years] as CashFlowItem['years'];
        nextYears[yearIndex] = Math.max(0, amount);
        return { ...row, years: nextYears };
      }),
    });
  }

  function addRow(kind: 'inflows' | 'outflows') {
    const newRow: CashFlowItem = {
      id: nextClientId(kind),
      label: kind === 'inflows' ? 'New Revenue Stream' : 'New Cost Line',
      years: [0, 0, 0, 0, 0, 0],
    };
    onChange({
      ...data,
      [kind]: [...data[kind], newRow],
    });
  }

  function removeRow(kind: 'inflows' | 'outflows', id: string) {
    onChange({
      ...data,
      [kind]: data[kind].filter((row) => row.id !== id),
    });
  }

  function resetDefaults() {
    onChange(DEFAULT_COST_BENEFIT_DATA);
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Net Present Value (NPV)
          </p>
          <p
            className={cn(
              'mt-1.5 text-xl font-semibold tracking-tight tabular-nums',
              summary.npv >= 0 ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'
            )}
          >
            {formatCurrency(Math.round(summary.npv))}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)] tabular-nums">
            Discounted at {data.discountRate}% / yr
          </p>
        </div>

        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Payback Period
          </p>
          <p className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            {summary.payback.formatted}
          </p>
          <p className="mt-1 font-mono text-[10px] text-[var(--text-secondary)] tabular-nums">
            {summary.payback.n !== undefined &&
            summary.payback.absA !== undefined &&
            summary.payback.b !== undefined
              ? `${summary.payback.n} + |${Math.round(summary.payback.absA)}| / ${Math.round(summary.payback.b)}`
              : 'Formula: n + |a| / b'}
          </p>
        </div>

        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            5-Yr Cumulative NCF
          </p>
          <p
            className={cn(
              'mt-1.5 text-xl font-semibold tracking-tight tabular-nums',
              summary.totalNcf >= 0 ? 'text-[var(--text-primary)]' : 'text-[var(--status-danger)]'
            )}
          >
            {formatCurrency(Math.round(summary.totalNcf))}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)] tabular-nums">
            In: {formatCurrency(summary.totalInflows)} · Out: {formatCurrency(summary.totalOutflows)}
          </p>
        </div>

        <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            5-Year ROI
          </p>
          <p className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
            {summary.roiPercent !== null ? `${summary.roiPercent.toFixed(1)}%` : 'N/A'}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            (Total Benefits − Costs) / Costs
          </p>
        </div>
      </div>

      {/* Discount Rate + Chart */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <TrendingUp className="size-4" />
            Cash Flow Trajectory
          </h3>

          <div className="flex items-center gap-2.5">
            <Label htmlFor="discount-rate" className="text-xs font-medium text-[var(--text-primary)]">
              Discount Rate (%)
            </Label>
            <Input
              id="discount-rate"
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={data.discountRate}
              onChange={(e) => updateDiscountRate(Number(e.target.value) || 0)}
              className="h-8 w-20 border-[var(--border-default)] font-mono text-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetDefaults}
              className="h-8 border-[var(--border-default)] text-xs"
              title="Load sample 5-year projection"
            >
              <RotateCcw className="size-3.5" />
              Sample
            </Button>
          </div>
        </div>

        <div className="h-64 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <ComposedChart data={summary.yearly} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                axisLine={{ stroke: 'var(--border-default)' }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                axisLine={{ stroke: 'var(--border-default)' }}
                tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
              />
              <Tooltip
                formatter={(val) => formatCurrency(Math.round(Number(val ?? 0)))}
                contentStyle={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-default)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <ReferenceLine y={0} stroke="var(--text-secondary)" strokeDasharray="4 4" />
              <Bar dataKey="ncf" name="Annual NCF" fill="var(--border-default)" radius={[4, 4, 0, 0]} />
              <Line
                type="monotone"
                dataKey="cumulativeNcf"
                name="Cumulative NCF"
                stroke="var(--text-primary)"
                strokeWidth={2.5}
                dot={{ r: 4, fill: 'var(--text-primary)' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cash Inflows & Outflows Editor */}
      <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Calculator className="size-4" />
            5-Year Cash Inflows &amp; Outflows ($)
          </h3>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="border-b border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="w-52 px-3 py-2 font-medium">Line Item</th>
                {YEAR_HEADERS.map((h) => (
                  <th key={h} className="px-2 py-2 text-right font-medium tabular-nums">
                    {h}
                  </th>
                ))}
                <th className="w-10 px-2 py-2" />
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--border-default)]">
              {/* Inflows Section Header */}
              <tr className="bg-[var(--bg-subtle)]">
                <td colSpan={8} className="border-l-[3px] border-l-[var(--status-success)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider">
                  <span className="inline-block rounded-[8px] bg-[var(--status-success-bg)] px-2 py-0.5 text-[var(--status-success)]">Inflows</span>
                </td>
              </tr>
              {data.inflows.map((row) => (
                <tr key={row.id} className="bg-[var(--bg-surface)]">
                  <td className="px-3 py-1.5">
                    <Input
                      value={row.label}
                      onChange={(e) => updateRowLabel('inflows', row.id, e.target.value)}
                      className="h-7 border-[var(--border-default)] text-xs"
                    />
                  </td>
                  {row.years.map((amt, idx) => (
                    <td key={idx} className="px-1.5 py-1.5">
                      <Input
                        type="number"
                        min={0}
                        value={amt}
                        onChange={(e) =>
                          updateRowYear('inflows', row.id, idx, Number(e.target.value) || 0)
                        }
                        className="h-7 border-[var(--border-default)] text-right font-mono text-xs tabular-nums"
                      />
                    </td>
                  ))}
                  <td className="px-2 py-1.5 text-right">
                    <button
                      type="button"
                      onClick={() => removeRow('inflows', row.id)}
                      aria-label="Remove inflow"
                      className={MATTE_DELETE_BTN}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              <tr className="bg-[var(--bg-subtle)]/60">
                <td colSpan={8} className="px-3 py-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => addRow('inflows')}
                    className="text-xs text-[var(--text-primary)]"
                  >
                    <Plus className="size-3" />
                    Add Inflow
                  </Button>
                </td>
              </tr>

              {/* Outflows Section Header */}
              <tr className="bg-[var(--bg-subtle)]">
                <td colSpan={8} className="border-l-[3px] border-l-[var(--status-danger)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider">
                  <span className="inline-block rounded-[8px] bg-[var(--status-danger-bg)] px-2 py-0.5 text-[var(--status-danger)]">Outflows</span>
                </td>
              </tr>
              {data.outflows.map((row) => (
                <tr key={row.id} className="bg-[var(--bg-surface)]">
                  <td className="px-3 py-1.5">
                    <Input
                      value={row.label}
                      onChange={(e) => updateRowLabel('outflows', row.id, e.target.value)}
                      className="h-7 border-[var(--border-default)] text-xs"
                    />
                  </td>
                  {row.years.map((amt, idx) => (
                    <td key={idx} className="px-1.5 py-1.5">
                      <Input
                        type="number"
                        min={0}
                        value={amt}
                        onChange={(e) =>
                          updateRowYear('outflows', row.id, idx, Number(e.target.value) || 0)
                        }
                        className="h-7 border-[var(--border-default)] text-right font-mono text-xs tabular-nums"
                      />
                    </td>
                  ))}
                  <td className="px-2 py-1.5 text-right">
                    <button
                      type="button"
                      onClick={() => removeRow('outflows', row.id)}
                      aria-label="Remove outflow"
                      className={MATTE_DELETE_BTN}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              <tr className="bg-[var(--bg-subtle)]/60">
                <td colSpan={8} className="px-3 py-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => addRow('outflows')}
                    className="text-xs text-[var(--text-primary)]"
                  >
                    <Plus className="size-3" />
                    Add Outflow
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Computed Yearly Financial Summary */}
        <div className="mt-5 overflow-x-auto rounded-lg border border-[var(--border-default)]">
          <table className="w-full min-w-[740px] text-right text-xs">
            <thead className="border-b border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="w-52 px-3 py-2 text-left font-medium">Calculated Metric</th>
                {summary.yearly.map((y) => (
                  <th key={y.year} className="px-2 py-2 font-medium tabular-nums">
                    {y.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)] font-mono tabular-nums">
              <tr>
                <td className="px-3 py-2 text-left font-sans font-medium text-[var(--text-primary)]">
                  Net Cash Flow (NCF)
                </td>
                {summary.yearly.map((y) => (
                  <td
                    key={y.year}
                    className={cn(
                      'px-2 py-2 font-medium',
                      y.ncf >= 0 ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'
                    )}
                  >
                    {formatCurrency(y.ncf)}
                  </td>
                ))}
              </tr>
              <tr className="bg-[var(--bg-subtle)]/40">
                <td className="px-3 py-2 text-left font-sans font-medium text-[var(--text-primary)]">
                  Cumulative NCF
                </td>
                {summary.yearly.map((y) => (
                  <td
                    key={y.year}
                    className={cn(
                      'px-2 py-2 font-semibold',
                      y.cumulativeNcf >= 0 ? 'text-[var(--text-primary)]' : 'text-[var(--status-warning)]'
                    )}
                  >
                    {formatCurrency(y.cumulativeNcf)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-3 py-2 text-left font-sans text-[var(--text-secondary)]">
                  Discount Factor (1/(1+r)^t)
                </td>
                {summary.yearly.map((y) => (
                  <td key={y.year} className="px-2 py-2 text-[var(--text-secondary)]">
                    {y.discountFactor.toFixed(3)}
                  </td>
                ))}
              </tr>
              <tr className="bg-[var(--bg-subtle)]/60">
                <td className="px-3 py-2 text-left font-sans font-semibold text-[var(--text-primary)]">
                  Present Value (PV)
                </td>
                {summary.yearly.map((y) => (
                  <td
                    key={y.year}
                    className={cn(
                      'px-2 py-2 font-semibold',
                      y.pv >= 0 ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'
                    )}
                  >
                    {formatCurrency(Math.round(y.pv))}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
