import { FormGroup } from '@angular/forms';
import { parseAmount } from '@shared/utility';
import {
  ESalaryContributionParty,
  IEarningsFromGross,
  IEmployeeAnnexure,
  ISalaryEstimate,
  ISalaryFields,
  ISalaryGrossUiFormField,
  IStoredSalaryAmounts,
} from '@features/payroll-management/types/payroll.interface';
import { IPayrollRules } from '@features/payroll-management/types/payroll.dto';

/** Standard salary round-off to nearest rupee. */
function roundToRupee(value: number): number {
  return Math.round(value);
}

/** Splits a gross salary by the payroll rules' salary split slab for that gross. */
export function calculateEarningsFromGross(
  grossSalary: number,
  rules: IPayrollRules
): IEarningsFromGross {
  const gross = Number(grossSalary ?? 0);
  const slab = rules.salarySplit.slabs.find(
    s => s.upTo === null || gross <= s.upTo
  );

  if (gross <= 0 || !slab) {
    return { basicSalary: 0, hra: 0, specialAllowance: 0 };
  }

  const basicSalary = roundToRupee((gross * slab.basicPercent) / 100);
  const hra = roundToRupee((gross * slab.hraPercent) / 100);

  return {
    basicSalary,
    hra,
    specialAllowance: gross - basicSalary - hra,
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
 * server uses (PF on basic up to the wage ceiling, ESIC on gross when within the threshold). The month's payslip is always worked out by the server from attendance.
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

export function syncSalaryFieldsFromGross(
  formGroup: FormGroup,
  grossSalary: number | null | undefined,
  rules: IPayrollRules | null
): void {
  if (!rules) {
    return;
  }
  const { basicSalary, hra, specialAllowance } = calculateEarningsFromGross(
    Number(grossSalary ?? 0),
    rules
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

const formatRupees = (value: number): string =>
  `₹${Math.round(value).toLocaleString('en-IN')}`;

/** How the PF amount is worked out, in words (e.g. "12% of basic, up to ₹15,000"). */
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
  const cap =
    rules.pf.wageCeiling > 0
      ? `, up to ${formatRupees(rules.pf.wageCeiling)}`
      : '';
  const rate =
    party === 'employer'
      ? rules.pf.employerEpfRate + rules.pf.employerEpsRate
      : rules.pf.employeeRate;
  return `${rate}% of basic${cap}`;
}

/** How the ESIC amount is worked out, in words. */
export function describeEsicRule(
  gross: number,
  rules: IPayrollRules | null,
  party: ESalaryContributionParty = 'employee'
): string {
  if (!rules) {
    return 'Payroll rules not available';
  }
  if (!rules.esic.enabled) {
    return 'ESIC not applicable';
  }
  const limit = formatRupees(rules.esic.grossThreshold);
  return gross > 0 && gross <= rules.esic.grossThreshold
    ? `${party === 'employer' ? rules.esic.employerRate : rules.esic.employeeRate}% of gross (gross up to ${limit})`
    : `Not applicable (gross above ${limit})`;
}
