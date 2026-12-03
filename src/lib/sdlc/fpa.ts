import type { CocomoMode, FpaComponentKey, FpaComplexity, FpaEstimatorPayload } from '@/types/database';

export const FPA_WEIGHTS: Record<
  FpaComponentKey,
  {
    label: string;
    shortLabel: string;
    description: string;
    weights: Record<FpaComplexity, number>;
  }
> = {
  ei: {
    label: 'External Inputs (EI)',
    shortLabel: 'EI',
    description: 'User/API data entry screens, forms, or mutations that update internal files.',
    weights: { low: 3, average: 4, high: 6 },
  },
  eo: {
    label: 'External Outputs (EO)',
    shortLabel: 'EO',
    description: 'Calculated reports, exports, charts, or derived data sent outside.',
    weights: { low: 4, average: 5, high: 7 },
  },
  eq: {
    label: 'External Inquiries (EQ)',
    shortLabel: 'EQ',
    description: 'Interactive lookups/queries displaying stored data without derived totals.',
    weights: { low: 3, average: 4, high: 6 },
  },
  ilf: {
    label: 'Internal Logical Files (ILF)',
    shortLabel: 'ILF',
    description: 'Logical data groups/tables maintained inside the application.',
    weights: { low: 7, average: 10, high: 15 },
  },
  eif: {
    label: 'External Interface Files (EIF)',
    shortLabel: 'EIF',
    description: 'External databases, auth providers, or third-party read-only stores.',
    weights: { low: 5, average: 7, high: 10 },
  },
};

export const COCOMO_COEFFICIENTS: Record<
  CocomoMode,
  { label: string; a: number; b: number; hint: string }
> = {
  organic: {
    label: 'Organic (Small/Experienced Team)',
    a: 2.4,
    b: 1.05,
    hint: 'a = 2.4, b = 1.05 — Familiar domain, agile web/SaaS apps.',
  },
  semi_detached: {
    label: 'Semi-Detached (Mixed Complexity)',
    a: 3.0,
    b: 1.12,
    hint: 'a = 3.0, b = 1.12 — Medium teams, mixed experience & integrations.',
  },
  embedded: {
    label: 'Embedded (Tight Constraints)',
    a: 3.6,
    b: 1.2,
    hint: 'a = 3.6, b = 1.20 — Strict hardware, security, or regulatory bounds.',
  },
};

export const DEFAULT_FPA_DATA: FpaEstimatorPayload = {
  rows: [
    { key: 'ei', optimistic: 4, likely: 6, pessimistic: 10, complexity: 'average' },
    { key: 'eo', optimistic: 2, likely: 4, pessimistic: 6, complexity: 'average' },
    { key: 'eq', optimistic: 3, likely: 5, pessimistic: 8, complexity: 'low' },
    { key: 'ilf', optimistic: 4, likely: 6, pessimistic: 8, complexity: 'average' },
    { key: 'eif', optimistic: 1, likely: 2, pessimistic: 3, complexity: 'low' },
  ],
  tdi: 35,
  hoursPerFp: 8,
  cocomoMode: 'organic',
  locPerFp: 53,
};

export interface FpaCalculatedRow {
  key: FpaComponentKey;
  label: string;
  shortLabel: string;
  expectedCount: number;
  weight: number;
  ufp: number;
}

export interface FpaEffortResult {
  rows: FpaCalculatedRow[];
  ufp: number;
  vaf: number;
  adjustedFp: number;
  personHours: number;
  personDays: number;
  personMonths: number;
  kloc: number;
  cocomoMonths: number;
  cocomoDays: number;
  cocomoHours: number;
  cocomoA: number;
  cocomoB: number;
}

export function calculateFpaEffort(data: FpaEstimatorPayload): FpaEffortResult {
  const rows: FpaCalculatedRow[] = data.rows.map((row) => {
    const meta = FPA_WEIGHTS[row.key];
    const opt = Math.max(0, Number(row.optimistic) || 0);
    const lik = Math.max(0, Number(row.likely) || 0);
    const pes = Math.max(0, Number(row.pessimistic) || 0);
    const expectedCount = (opt + 4 * lik + pes) / 6;
    const weight = meta.weights[row.complexity] ?? meta.weights.average;
    const ufp = expectedCount * weight;

    return {
      key: row.key,
      label: meta.label,
      shortLabel: meta.shortLabel,
      expectedCount,
      weight,
      ufp,
    };
  });

  const ufp = rows.reduce((sum, r) => sum + r.ufp, 0);
  const clampedTdi = Math.max(0, Math.min(70, Number(data.tdi) || 0));
  const vaf = 0.65 + 0.01 * clampedTdi;
  const adjustedFp = ufp * vaf;

  const hoursPerFp = Math.max(1, Number(data.hoursPerFp) || 8);
  const personHours = adjustedFp * hoursPerFp;
  const personDays = personHours / 8;
  const personMonths = personHours / 160;

  const locPerFp = Math.max(1, Number(data.locPerFp) || 53);
  const kloc = (adjustedFp * locPerFp) / 1000;
  const coeff = COCOMO_COEFFICIENTS[data.cocomoMode] ?? COCOMO_COEFFICIENTS.organic;
  const cocomoMonths = kloc > 0 ? coeff.a * Math.pow(kloc, coeff.b) : 0;
  const cocomoDays = cocomoMonths * 20;
  const cocomoHours = cocomoMonths * 160;

  return {
    rows,
    ufp,
    vaf,
    adjustedFp,
    personHours,
    personDays,
    personMonths,
    kloc,
    cocomoMonths,
    cocomoDays,
    cocomoHours,
    cocomoA: coeff.a,
    cocomoB: coeff.b,
  };
}
