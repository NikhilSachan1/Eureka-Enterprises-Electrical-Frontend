import { IProfitabilityCalcLine } from '../types/project-profitability.interface';

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Share of the whole, 0–100 with one decimal. */
export function percent(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0;
}

export function inr(value: number): string {
  return INR_FORMAT.format(value);
}

export function countLabel(count: number, noun: string): string {
  const plural = noun.endsWith('ry') ? `${noun.slice(0, -1)}ies` : `${noun}s`;
  return `${count} ${count === 1 ? noun : plural}`;
}

/** Lines of a sum from signed amounts; the first always shows, later zero ones are left out. */
export function calcLines(
  ...items: [label: string, amount: number][]
): IProfitabilityCalcLine[] {
  return items
    .filter(([, amount], index) => index === 0 || round2(amount) !== 0)
    .map(([label, amount], index) => ({
      op: index === 0 ? '' : amount < 0 ? '−' : '+',
      label,
      amount: index === 0 ? round2(amount) : Math.abs(round2(amount)),
    }));
}

const INR_FORMAT = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
