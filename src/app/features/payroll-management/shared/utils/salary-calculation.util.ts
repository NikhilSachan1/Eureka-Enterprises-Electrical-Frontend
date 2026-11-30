import { FormGroup } from '@angular/forms';
import { parseAmount } from '@shared/utility';
import {
  GROSS_SALARY_SPLIT_THRESHOLD,
  HIGH_GROSS_BASIC_RATIO,
  LOW_GROSS_BASIC_RATIO,
} from '@features/payroll-management/constants';
import {
  IEarningsFromGross,
  IEmployeeAnnexure,
  ISalaryEstimate,
  ISalaryFields,
  ISalaryGrossUiFormField,
} from '@features/payroll-management/types/payroll.interface';
import { IPayrollRules } from '@features/payroll-management/types/payroll.dto';

/** Standard salary round-off to nearest rupee. */
function roundToRupee(value: number): number {
  return Math.round(value);
}

export function calculateEarningsFromGross(
  grossSalary: number
): IEarningsFromGross {
  const gross = Number(grossSalary ?? 0);

  if (gross <= 0) {
    return { basicSalary: 0, hra: 0, specialAllowance: 0 };
  }

  const basicRatio =
    gross <= GROSS_SALARY_SPLIT_THRESHOLD
      ? LOW_GROSS_BASIC_RATIO
      : HIGH_GROSS_BASIC_RATIO;

  const basicSalary = roundToRupee(gross * basicRatio);
  const remainder = gross - basicSalary;
  const allowanceHalf = Math.floor(remainder / 2);
  const oddRupee = remainder - allowanceHalf * 2;

  return {
    basicSalary: basicSalary + oddRupee,
    hra: allowanceHalf,
    specialAllowance: allowanceHalf,
  };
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
 * server uses (PF on basic up to the wage ceiling, ESIC on gross when within the threshold, PT
 * slab). The month's payslip is always worked out by the server from attendance.
 */
export function estimateSalary(
  fields: ISalaryFields,
  rules: IPayrollRules | null
): ISalaryEstimate {
  const gross = roundToRupee(
    fields.basic + fields.hra + fields.specialAllowance
  );
  const tds = roundToRupee(fields.tds ?? 0);

  if (!rules) {
    return {
      gross,
      employeePf: 0,
      esic: 0,
      professionalTax: 0,
      tds,
      totalDeductions: tds,
      inHand: gross - tds,
      employerContribution: 0,
      ctc: gross,
    };
  }

  const { pf, esic, professionalTax } = rules;
  const pfBasic = fields.pfApplicable && pf.enabled ? fields.basic : 0;
  const pfWage = roundToRupee(
    pf.wageCeiling > 0 ? Math.min(pfBasic, pf.wageCeiling) : pfBasic
  );
  const employeePf = roundToRupee((pfWage * pf.employeeRate) / 100);
  const employerPf = roundToRupee(
    (pfWage * (pf.employerEpsRate + pf.employerEpfRate)) / 100
  );

  const esicCovered = esic.enabled && gross > 0 && gross <= esic.grossThreshold;
  const employeeEsic = esicCovered
    ? Math.ceil((gross * esic.employeeRate) / 100)
    : 0;
  const employerEsic = esicCovered
    ? Math.ceil((gross * esic.employerRate) / 100)
    : 0;

  const slab = professionalTax.enabled
    ? professionalTax.slabs.find(s => s.upTo === null || gross <= s.upTo)
    : undefined;
  const pt = gross > 0 ? (slab?.amount ?? 0) : 0;

  const totalDeductions = employeePf + employeeEsic + pt + tds;
  const employerContribution = employerPf + employerEsic;

  return {
    gross,
    employeePf,
    esic: employeeEsic,
    professionalTax: pt,
    tds,
    totalDeductions,
    inHand: gross - totalDeductions,
    employerContribution,
    ctc: gross + employerContribution,
  };
}

export function syncSalaryFieldsFromGross(
  formGroup: FormGroup,
  grossSalary: number | null | undefined
): void {
  const { basicSalary, hra, specialAllowance } = calculateEarningsFromGross(
    Number(grossSalary ?? 0)
  );

  formGroup.patchValue(
    { basicSalary, hra, specialAllowance },
    { emitEvent: true }
  );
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

/** Stored full-month deductions: TDS as entered, PF + ESIC + PT from the payroll rules. */
export function buildDeductionsAnnexure(amounts: {
  tds?: string | null;
  totalDeductions?: string | null;
}): IEmployeeAnnexure['deductions'] {
  const total = parseAmount(amounts.totalDeductions);
  const tds = parseAmount(amounts.tds);

  return {
    items: [
      { label: 'PF + ESIC + PT (payroll rules)', value: total - tds },
      { label: 'TDS', value: tds },
    ],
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

/** Employer PF + employer ESIC = CTC − gross. */
export function buildEmployerBenefitsAnnexure(amounts: {
  grossSalary?: string | null;
  ctc?: string | null;
}): IEmployeeAnnexure['employerBenefits'] {
  const value = Math.max(
    parseAmount(amounts.ctc) - parseAmount(amounts.grossSalary),
    0
  );

  return {
    items: [{ label: 'Employer PF + ESIC', value }],
    total: value,
  };
}

const formatRupees = (value: number): string =>
  `₹${Math.round(value).toLocaleString('en-IN')}`;

/** How the PF amount is worked out, in words (e.g. "12% of basic, up to ₹15,000"). */
export function describePfRule(
  fields: ISalaryFields,
  rules: IPayrollRules | null
): string {
  if (!rules) {
    return 'Payroll rules not available';
  }
  if (!rules.pf.enabled || !fields.pfApplicable) {
    return 'PF not applicable';
  }
  const cap =
    rules.pf.wageCeiling > 0
      ? `, up to ${formatRupees(rules.pf.wageCeiling)}`
      : '';
  return `${rules.pf.employeeRate}% of basic${cap}`;
}

/** How the ESIC amount is worked out, in words. */
export function describeEsicRule(
  gross: number,
  rules: IPayrollRules | null
): string {
  if (!rules) {
    return 'Payroll rules not available';
  }
  if (!rules.esic.enabled) {
    return 'ESIC not applicable';
  }
  const limit = formatRupees(rules.esic.grossThreshold);
  return gross > 0 && gross <= rules.esic.grossThreshold
    ? `${rules.esic.employeeRate}% of gross (gross up to ${limit})`
    : `Not applicable (gross above ${limit})`;
}
