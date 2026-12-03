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
        <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#6B6B68]">
            Net Present Value (NPV)
          </p>
          <p
            className={cn(
              'mt-1.5 font-mono text-xl font-semibold',
              summary.npv >= 0 ? 'text-emerald-700' : 'text-red-600'
            )}
          >
            {formatCurrency(Math.round(summary.npv))}
          </p>
          <p className="mt-1 text-[11px] text-[#6B6B68]">
            Discounted at {data.discountRate}% / yr
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#6B6B68]">
            Payback Period
          </p>
          <p className="mt-1.5 font-mono text-xl font-semibold text-[#1F1F1F]">
            {summary.payback.formatted}
          </p>
          <p className="mt-1 font-mono text-[10px] text-[#6B6B68]">
            {summary.payback.n !== undefined &&
            summary.payback.absA !== undefined &&
            summary.payback.b !== undefined
              ? `${summary.payback.n} + |${Math.round(summary.payback.absA)}| / ${Math.round(summary.payback.b)}`
              : 'Formula: n + |a| / b'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#6B6B68]">
            5-Yr Cumulative NCF
          </p>
          <p
            className={cn(
              'mt-1.5 font-mono text-xl font-semibold',
              summary.totalNcf >= 0 ? 'text-[#1F1F1F]' : 'text-red-600'
            )}
          >
            {formatCurrency(Math.round(summary.totalNcf))}
          </p>
          <p className="mt-1 text-[11px] text-[#6B6B68]">
            In: {formatCurrency(summary.totalInflows)} · Out: {formatCurrency(summary.totalOutflows)}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#6B6B68]">
            5-Year ROI
          </p>
          <p className="mt-1.5 font-mono text-xl font-semibold text-[#1F1F1F]">
            {summary.roiPercent !== null ? `${summary.roiPercent.toFixed(1)}%` : 'N/A'}
          </p>
          <p className="mt-1 text-[11px] text-[#6B6B68]">
            (Total Benefits − Costs) / Costs
          </p>
        </div>
      </div>

      {/* Discount Rate + Chart */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
              <TrendingUp className="size-4" />
              Cumulative NCF &amp; Annual Cash Flow Trajectory
            </h3>
            <p className="text-xs text-[#6B6B68]">
              Bars show annual Net Cash Flow; line tracks Cumulative NCF crossing breakeven ($0).
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Label htmlFor="discount-rate" className="text-xs font-medium text-[#1F1F1F]">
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
              className="h-8 w-20 border-[#E5E5E3] font-mono text-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetDefaults}
              className="h-8 border-[#E5E5E3] text-xs"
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
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E3" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#6B6B68' }}
                axisLine={{ stroke: '#E5E5E3' }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#6B6B68' }}
                axisLine={{ stroke: '#E5E5E3' }}
                tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
              />
              <Tooltip
                formatter={(val) => formatCurrency(Math.round(Number(val ?? 0)))}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E5E5E3',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <ReferenceLine y={0} stroke="#9B9B96" strokeDasharray="4 4" />
              <Bar dataKey="ncf" name="Annual NCF" fill="#D4D4D0" radius={[4, 4, 0, 0]} />
              <Line
                type="monotone"
                dataKey="cumulativeNcf"
                name="Cumulative NCF"
                stroke="#1F1F1F"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#1F1F1F' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cash Inflows & Outflows Editor */}
      <div className="rounded-xl border border-[#E5E5E3] bg-[#FFFFFF] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1F1F1F]">
            <Calculator className="size-4" />
            5-Year Cash Inflows &amp; Outflows ($)
          </h3>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E5E5E3]">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="border-b border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68]">
              <tr>
                <th className="w-52 px-3 py-2 font-medium">Line Item</th>
                {YEAR_HEADERS.map((h) => (
                  <th key={h} className="px-2 py-2 text-right font-mono font-medium">
                    {h}
                  </th>
                ))}
                <th className="w-10 px-2 py-2" />
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5E5E3]">
              {/* Inflows Section Header */}
              <tr className="bg-emerald-50/50">
                <td colSpan={8} className="px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
                  Cash Inflows (Benefits / Revenue)
                </td>
              </tr>
              {data.inflows.map((row) => (
                <tr key={row.id} className="bg-[#FFFFFF]">
                  <td className="px-3 py-1.5">
                    <Input
                      value={row.label}
                      onChange={(e) => updateRowLabel('inflows', row.id, e.target.value)}
                      className="h-7 border-[#E5E5E3] text-xs"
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
                        className="h-7 border-[#E5E5E3] text-right font-mono text-xs"
                      />
                    </td>
                  ))}
                  <td className="px-2 py-1.5 text-right">
                    <button
                      type="button"
                      onClick={() => removeRow('inflows', row.id)}
                      aria-label="Remove inflow"
                      className="rounded p-1 text-[#9B9B96] hover:bg-[#F7F7F5] hover:text-red-600"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              <tr className="bg-[#F7F7F5]/60">
                <td colSpan={8} className="px-3 py-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => addRow('inflows')}
                    className="text-xs text-[#1F1F1F]"
                  >
                    <Plus className="size-3" />
                    Add Cash Inflow
                  </Button>
                </td>
              </tr>

              {/* Outflows Section Header */}
              <tr className="bg-rose-50/50">
                <td colSpan={8} className="px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-800">
                  Cash Outflows (Development, Cloud, Licenses)
                </td>
              </tr>
              {data.outflows.map((row) => (
                <tr key={row.id} className="bg-[#FFFFFF]">
                  <td className="px-3 py-1.5">
                    <Input
                      value={row.label}
                      onChange={(e) => updateRowLabel('outflows', row.id, e.target.value)}
                      className="h-7 border-[#E5E5E3] text-xs"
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
                        className="h-7 border-[#E5E5E3] text-right font-mono text-xs"
                      />
                    </td>
                  ))}
                  <td className="px-2 py-1.5 text-right">
                    <button
                      type="button"
                      onClick={() => removeRow('outflows', row.id)}
                      aria-label="Remove outflow"
                      className="rounded p-1 text-[#9B9B96] hover:bg-[#F7F7F5] hover:text-red-600"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              <tr className="bg-[#F7F7F5]/60">
                <td colSpan={8} className="px-3 py-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => addRow('outflows')}
                    className="text-xs text-[#1F1F1F]"
                  >
                    <Plus className="size-3" />
                    Add Cash Outflow
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Computed Yearly Financial Summary */}
        <div className="mt-5 overflow-x-auto rounded-lg border border-[#E5E5E3]">
          <table className="w-full min-w-[740px] text-right text-xs">
            <thead className="border-b border-[#E5E5E3] bg-[#F7F7F5] text-[#6B6B68]">
              <tr>
                <th className="w-52 px-3 py-2 text-left font-medium">Calculated Metric</th>
                {summary.yearly.map((y) => (
                  <th key={y.year} className="px-2 py-2 font-mono font-medium">
                    {y.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] font-mono">
              <tr>
                <td className="px-3 py-2 text-left font-sans font-medium text-[#1F1F1F]">
                  Net Cash Flow (NCF)
                </td>
                {summary.yearly.map((y) => (
                  <td
                    key={y.year}
                    className={cn(
                      'px-2 py-2 font-medium',
                      y.ncf >= 0 ? 'text-emerald-700' : 'text-red-600'
                    )}
                  >
                    {formatCurrency(y.ncf)}
                  </td>
                ))}
              </tr>
              <tr className="bg-[#F7F7F5]/40">
                <td className="px-3 py-2 text-left font-sans font-medium text-[#1F1F1F]">
                  Cumulative NCF
                </td>
                {summary.yearly.map((y) => (
                  <td
                    key={y.year}
                    className={cn(
                      'px-2 py-2 font-semibold',
                      y.cumulativeNcf >= 0 ? 'text-[#1F1F1F]' : 'text-amber-700'
                    )}
                  >
                    {formatCurrency(y.cumulativeNcf)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-3 py-2 text-left font-sans text-[#6B6B68]">
                  Discount Factor (1/(1+r)^t)
                </td>
                {summary.yearly.map((y) => (
                  <td key={y.year} className="px-2 py-2 text-[#6B6B68]">
                    {y.discountFactor.toFixed(3)}
                  </td>
                ))}
              </tr>
              <tr className="bg-[#F7F7F5]/60">
                <td className="px-3 py-2 text-left font-sans font-semibold text-[#1F1F1F]">
                  Present Value (PV)
                </td>
                {summary.yearly.map((y) => (
                  <td
                    key={y.year}
                    className={cn(
                      'px-2 py-2 font-semibold',
                      y.pv >= 0 ? 'text-emerald-700' : 'text-red-600'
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
