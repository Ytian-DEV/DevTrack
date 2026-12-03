import type { CostBenefitPayload } from '@/types/database';

export const DEFAULT_COST_BENEFIT_DATA: CostBenefitPayload = {
  discountRate: 10,
  inflows: [
    {
      id: 'inflow-payments',
      label: 'Customer Payments',
      years: [0, 12000, 28000, 45000, 62000, 80000],
    },
    {
      id: 'inflow-subscriptions',
      label: 'Recurring Subscriptions',
      years: [0, 6000, 18000, 32000, 48000, 65000],
    },
    {
      id: 'inflow-ads',
      label: 'Ads / Sponsorships',
      years: [0, 1000, 2500, 4000, 6000, 8000],
    },
  ],
  outflows: [
    {
      id: 'outflow-cloud',
      label: 'Cloud & API Usage',
      years: [4000, 3600, 4800, 6200, 7500, 9000],
    },
    {
      id: 'outflow-licenses',
      label: 'Software Licenses',
      years: [3000, 1800, 1800, 2200, 2200, 2500],
    },
    {
      id: 'outflow-hosting',
      label: 'Hosting, Domain & Tools',
      years: [25000, 2400, 2800, 3200, 3600, 4000],
    },
  ],
};

export interface YearlyCostBenefitRow {
  year: number;
  label: string;
  inflows: number;
  outflows: number;
  ncf: number;
  cumulativeNcf: number;
  discountFactor: number;
  pv: number;
}

export interface PaybackPeriodResult {
  recovered: boolean;
  years: number | null;
  formatted: string;
  n?: number;
  absA?: number;
  b?: number;
}

export interface CostBenefitSummary {
  yearly: YearlyCostBenefitRow[];
  totalInflows: number;
  totalOutflows: number;
  totalNcf: number;
  npv: number;
  roiPercent: number | null;
  payback: PaybackPeriodResult;
}

export function calculateCostBenefit(data: CostBenefitPayload): CostBenefitSummary {
  const rate = Math.max(0, Math.min(100, Number(data.discountRate) || 0)) / 100;
  const yearly: YearlyCostBenefitRow[] = [];

  let cumulativeNcf = 0;
  let totalInflows = 0;
  let totalOutflows = 0;
  let npv = 0;

  for (let year = 0; year <= 5; year += 1) {
    const inflows = data.inflows.reduce(
      (sum, item) => sum + (Number(item.years[year]) || 0),
      0
    );
    const outflows = data.outflows.reduce(
      (sum, item) => sum + (Number(item.years[year]) || 0),
      0
    );
    const ncf = inflows - outflows;
    cumulativeNcf += ncf;

    const discountFactor = 1 / Math.pow(1 + rate, year);
    const pv = ncf * discountFactor;

    totalInflows += inflows;
    totalOutflows += outflows;
    npv += pv;

    yearly.push({
      year,
      label: year === 0 ? 'Yr 0' : `Yr ${year}`,
      inflows,
      outflows,
      ncf,
      cumulativeNcf,
      discountFactor,
      pv,
    });
  }

  let payback: PaybackPeriodResult = {
    recovered: false,
    years: null,
    formatted: 'Not recovered within 5 yrs',
  };

  if (yearly[0].cumulativeNcf >= 0 && totalOutflows > 0) {
    payback = {
      recovered: true,
      years: 0,
      formatted: '0.00 yrs (Immediate)',
    };
  } else {
    for (let i = 0; i < yearly.length - 1; i += 1) {
      const current = yearly[i];
      const next = yearly[i + 1];
      if (current.cumulativeNcf < 0 && next.cumulativeNcf >= 0 && next.ncf > 0) {
        const absA = Math.abs(current.cumulativeNcf);
        const b = next.ncf;
        const years = i + absA / b;
        payback = {
          recovered: true,
          years,
          formatted: `${years.toFixed(2)} yrs`,
          n: i,
          absA,
          b,
        };
        break;
      }
    }
  }

  const totalNcf = totalInflows - totalOutflows;
  const roiPercent =
    totalOutflows > 0 ? ((totalInflows - totalOutflows) / totalOutflows) * 100 : null;

  return {
    yearly,
    totalInflows,
    totalOutflows,
    totalNcf,
    npv,
    roiPercent,
    payback,
  };
}

export function formatCurrency(value: number): string {
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return value < 0 ? `-$${formatted}` : `$${formatted}`;
}
