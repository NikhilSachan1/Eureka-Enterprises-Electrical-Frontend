import { parseAmount } from '@shared/utility';
import {
  ESalaryContributionParty,
  IEarningsFromGross,
  IEmployeeAnnexure,
  ISalaryEstimate,
  ISalaryFields,
  ISalaryGrossUiFormField,
  ISalarySplitPercents,
  IStoredSalaryAmounts,
} from '@features/payroll-management/types/payroll.interface';
import { IPayrollRules } from '@features/payroll-management/types/payroll.dto';

const formatRupees = (value: number): string =>
  `₹${Math.round(value).toLocaleString('en-IN')}`;

/** Standard salary round-off to nearest rupee. */
function roundToRupee(value: number): number {
  return Math.round(value);
}

type TSplitSlab = IPayrollRules['salarySplit']['slabs'][number];

/** Salary split slabs in gross order: those with an "up to" by amount, the open-ended one last. */
function slabsInGrossOrder(rules: IPayrollRules): TSplitSlab[] {
  const { slabs } = rules.salarySplit;
  return [
    ...slabs
      .filter(slab => slab.upTo !== null)
      .sort((x, y) => (x.upTo as number) - (y.upTo as number)),
    ...slabs.filter(slab => slab.upTo === null),
  ];
}

/**
 * Employer PF % of Basic. The company pays it all into PF (nothing to pension / EPS); older
 * rules versions that still split it into EPF + EPS count both parts here.
 */
export function employerPfRate(pf: IPayrollRules['pf']): number {
  return Math.round((pf.employerEpfRate + pf.employerEpsRate) * 100) / 100;
}

/** The payroll rules' salary split slab a gross falls in. */
export function salarySplitSlab(
  gross: number,
  rules: IPayrollRules | null
): TSplitSlab | null {
  if (!rules) {
    return null;
  }
  const slabs = slabsInGrossOrder(rules);
  return (
    slabs.find(s => s.upTo === null || gross <= s.upTo) ?? slabs.at(-1) ?? null
  );
}

/** "gross up to ₹30,000" / "gross above ₹30,000" for the slab a gross falls in ('' with one slab). */
export function salarySplitBand(
  gross: number,
  rules: IPayrollRules | null
): string {
  if (!rules || rules.salarySplit.slabs.length < 2) {
    return '';
  }
  const slabs = slabsInGrossOrder(rules);
  const upTo = salarySplitSlab(gross, rules)?.upTo;
  if (upTo !== null && upTo !== undefined) {
    return `gross up to ${formatRupees(upTo)}`;
  }
  return `gross above ${formatRupees(slabs.at(-2)?.upTo ?? 0)}`;
}

/** Basic and HRA at their % of gross (rounded to the rupee); Special Allowance takes the rest. */
export function splitGross(
  grossSalary: number,
  percents: ISalarySplitPercents
): IEarningsFromGross {
  const gross = roundToRupee(Number(grossSalary ?? 0));
  if (gross <= 0) {
    return { basicSalary: 0, hra: 0, specialAllowance: 0 };
  }
  const basicSalary = roundToRupee((gross * percents.basicPercent) / 100);
  const hra = roundToRupee((gross * percents.hraPercent) / 100);
  return {
    basicSalary,
    hra,
    specialAllowance: Math.max(gross - basicSalary - hra, 0),
  };
}

/** Splits a gross salary by the payroll rules' salary split slab for that gross. */
export function calculateEarningsFromGross(
  grossSalary: number,
  rules: IPayrollRules
): IEarningsFromGross {
  const slab = salarySplitSlab(Number(grossSalary ?? 0), rules);
  return slab
    ? splitGross(grossSalary, slab)
    : { basicSalary: 0, hra: 0, specialAllowance: 0 };
}

/** A form value as a rupee amount (empty / not a number reads as 0). */
export function toRupees(value: unknown): number {
  return Number(value ?? 0) || 0;
}

/** Same Basic, HRA and Special Allowance (false when either is missing). */
export function sameEarnings(
  a: IEarningsFromGross | null,
  b: IEarningsFromGross | null
): boolean {
  return (
    !!a &&
    !!b &&
    a.basicSalary === b.basicSalary &&
    a.hra === b.hra &&
    a.specialAllowance === b.specialAllowance
  );
}

export function deriveGrossFromEarnings(
  basicSalary: number,
  hra: number,
  specialAllowance: number
): number {
  return roundToRupee(basicSalary + hra + specialAllowance);
}

/**
 * Full-month preview of a structure under the payroll rules in force — the same arithmetic the
 * server uses (PF on basic up to the wage ceiling, ESIC on basic while the basic is within the threshold). The month's payslip is always worked out by the server from attendance.
 */
export function estimateSalary(
  fields: ISalaryFields,
  rules: IPayrollRules | null
): ISalaryEstimate {
  const gross = roundToRupee(
    fields.basic + fields.hra + fields.specialAllowance
  );

  if (!rules) {
    return {
      gross,
      employeePf: 0,
      esic: 0,
      totalDeductions: 0,
      inHand: gross,
      employerPf: 0,
      employerEsic: 0,
      employerContribution: 0,
      ctc: gross,
    };
  }

  const { pf, esic } = rules;
  const pfBasic = fields.pfApplicable && pf.enabled ? fields.basic : 0;
  const pfWage = roundToRupee(
    pf.wageCeiling > 0 ? Math.min(pfBasic, pf.wageCeiling) : pfBasic
  );
  const employeePf = roundToRupee((pfWage * pf.employeeRate) / 100);
  const employerPf = roundToRupee((pfWage * employerPfRate(pf)) / 100);

  const esicWage = roundToRupee(fields.basic);
  const esicCovered = isEsicCovered(esicWage, rules);
  const employeeEsic = esicCovered
    ? Math.ceil((esicWage * esic.employeeRate) / 100)
    : 0;
  const employerEsic = esicCovered
    ? Math.ceil((esicWage * esic.employerRate) / 100)
    : 0;

  const totalDeductions = employeePf + employeeEsic;
  const employerContribution = employerPf + employerEsic;

  return {
    gross,
    employeePf,
    esic: employeeEsic,
    totalDeductions,
    inHand: gross - totalDeductions,
    employerPf,
    employerEsic,
    employerContribution,
    ctc: gross + employerContribution,
  };
}

export function omitGrossSalaryFromFormData<
  T extends Partial<ISalaryGrossUiFormField>,
>(formData: T): Omit<T, 'grossSalary'> {
  const apiPayload = { ...formData };
  delete apiPayload.grossSalary;
  return apiPayload;
}

export function buildEarningsAnnexure(amounts: {
  basic?: string | null;
  hra?: string | null;
  specialAllowance?: string | null;
  grossSalary?: string | null;
}): IEmployeeAnnexure['earnings'] {
  return {
    items: [
      { label: 'Basic Salary', value: parseAmount(amounts.basic) },
      { label: 'HRA', value: parseAmount(amounts.hra) },
      {
        label: 'Special Allowance',
        value: parseAmount(amounts.specialAllowance),
      },
    ],
    total: parseAmount(amounts.grossSalary),
  };
}

const hasValue = (value: string | null | undefined): boolean =>
  value !== null && value !== undefined;

const nonZero = (
  items: IEmployeeAnnexure['deductions']['items']
): IEmployeeAnnexure['deductions']['items'] => items.filter(i => i.value > 0);

/**
 * Deductions as saved on the structure. Older change-log snapshots carry only the total
 * (or the pre-rules `esic` field), so they fall back to one combined line.
 */
export function buildDeductionsAnnexure(
  amounts: IStoredSalaryAmounts
): IEmployeeAnnexure['deductions'] {
  const total = parseAmount(amounts.totalDeductions);
  const employeeEsic = amounts.employeeEsic ?? amounts.esic;

  if (!hasValue(amounts.employeePf) && !hasValue(employeeEsic)) {
    return {
      items: nonZero([{ label: 'PF + ESIC', value: total }]),
      total,
    };
  }

  const pf = parseAmount(amounts.employeePf);
  const esic = parseAmount(employeeEsic);
  return {
    items: nonZero([
      { label: 'Provident Fund (PF)', value: pf },
      { label: 'ESIC', value: esic },
    ]),
    total,
  };
}

/** API salary amounts (`netSalary`, `ctc`) are monthly; annual = monthly × 12. */
function buildMonthlyAnnualSummary(amount?: string | null): {
  monthlyValue: number;
  annualValue: number;
} {
  const monthly = parseAmount(amount);
  return {
    monthlyValue: monthly,
    annualValue: monthly * 12,
  };
}

export function buildNetSalarySummary(
  netSalary?: string | null
): ReturnType<typeof buildMonthlyAnnualSummary> {
  return buildMonthlyAnnualSummary(netSalary);
}

export function buildCtcSummary(
  ctc?: string | null
): ReturnType<typeof buildMonthlyAnnualSummary> {
  return buildMonthlyAnnualSummary(ctc);
}

/** Employer PF and ESIC as saved; older snapshots only know CTC − gross. */
export function buildEmployerBenefitsAnnexure(
  amounts: IStoredSalaryAmounts
): IEmployeeAnnexure['employerBenefits'] {
  const total = Math.max(
    parseAmount(amounts.ctc) - parseAmount(amounts.grossSalary),
    0
  );

  if (!hasValue(amounts.employerPf) && !hasValue(amounts.employerEsic)) {
    return {
      items: nonZero([{ label: 'Employer PF + ESIC', value: total }]),
      total,
    };
  }

  return {
    items: nonZero([
      { label: 'Employer PF', value: parseAmount(amounts.employerPf) },
      { label: 'Employer ESIC', value: parseAmount(amounts.employerEsic) },
    ]),
    total,
  };
}

/**
 * How the PF amount is worked out, in words, e.g.
 * "12% of Basic · Basic counted up to ₹15,000, so at most ₹1,800".
 */
export function describePfRule(
  fields: ISalaryFields,
  rules: IPayrollRules | null,
  party: ESalaryContributionParty = 'employee'
): string {
  if (!rules) {
    return 'Payroll rules not available';
  }
  if (!rules.pf.enabled || !fields.pfApplicable) {
    return 'PF not applicable';
  }
  const rate =
    party === 'employer' ? employerPfRate(rules.pf) : rules.pf.employeeRate;
  const ceiling = rules.pf.wageCeiling;
  return ceiling > 0
    ? `${rate}% of Basic · Basic counted up to ${formatRupees(ceiling)}, so at most ${formatRupees((ceiling * rate) / 100)}`
    : `${rate}% of full Basic`;
}

/** How the ESIC amount is worked out, in words. */
export function describeEsicRule(
  basic: number,
  rules: IPayrollRules | null,
  party: ESalaryContributionParty = 'employee'
): string {
  if (!rules) {
    return 'Payroll rules not available';
  }
  if (!rules.esic.enabled) {
    return 'ESIC not applicable';
  }
  const limit = formatRupees(rules.esic.basicThreshold);
  return isEsicCovered(basic, rules)
    ? `${party === 'employer' ? rules.esic.employerRate : rules.esic.employeeRate}% of Basic · applies while Basic is up to ${limit}`
    : `Not applicable · Basic is above ${limit}`;
}

/** ESIC applies while the basic is within the threshold. */
export function isEsicCovered(basic: number, rules: IPayrollRules): boolean {
  return rules.esic.enabled && basic > 0 && basic <= rules.esic.basicThreshold;
}
