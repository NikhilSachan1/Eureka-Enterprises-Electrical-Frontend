import {
  IPayslipGetBaseResponseDto,
  ISalaryStructureGetBaseResponseDto,
  IPayrollRules,
} from './payroll.dto';
import { EPayslipStatus } from './payroll.enum';

export interface ISalaryStructure {
  id: string;
  effectiveFrom: string;
  ctc: string;
  employeeName: string;
  employeeCode: string;
  originalRawData: ISalaryStructureGetBaseResponseDto;
}

export interface IEmployeeAnnexure {
  earnings: {
    items: IEmployeeAnnexureItem[];
    total: number;
  };
  deductions: {
    items: IEmployeeAnnexureItem[];
    total: number;
  };
  employerBenefits: {
    items: IEmployeeAnnexureItem[];
    total: number;
  };
  salarySummary: {
    items: IEmployeeAnnexureSummaryItem[];
  };
  notPartCTC: {
    items: IEmployeeAnnexureItem[];
  };
  effectiveFrom: string;
  originalRawData: ISalaryStructureGetBaseResponseDto;
}

export interface IEmployeeAnnexureSummaryItem {
  title: string;
  monthlyValue: number;
  annualValue: number;
}

export interface IEmployeeAnnexureItem {
  label: string;
  value: number;
}

export interface IEmployeeSalaryRevisionHistoryItem
  extends Omit<IEmployeeAnnexure, 'originalRawData'> {
  changedByUser: string;
  changedAt: string;
  reason: string;
  isActive: boolean;
  changeType: string;
}

export interface ISalaryGrossUiFormField {
  grossSalary: number;
}

export interface ISalaryFields {
  basic: number;
  hra: number;
  specialAllowance: number;
  pfApplicable: boolean;
}

export interface IEarningsFromGross {
  basicSalary: number;
  hra: number;
  specialAllowance: number;
}

/** Full-month preview of a salary structure under the payroll rules. */
export interface ISalaryEstimate {
  gross: number;
  employeePf: number;
  esic: number;
  totalDeductions: number;
  inHand: number;
  employerPf: number;
  employerEsic: number;
  /** Employer PF + employer ESIC */
  employerContribution: number;
  ctc: number;
}

export interface IEmployeeSalarySummaryItem {
  label: string;
  value: number;
  description: string;
  icon?: string;
}

export interface ISalaryDetailResolverResponse {
  basicSalary: string;
  hra: string;
  specialAllowance: string;
  pfApplicable: boolean;
}

export interface IPayslip {
  id: string;
  grossEarnings: string;
  totalDeductions: string;
  netPayable: string;
  status: EPayslipStatus;
  employeeName: string;
  employeeCode: string;
  period: string; // Formatted as "Month Year" (e.g., "January 2024")
  attendanceDetails: {
    totalDays: number;
    payDays: number;
    presentDays: number;
    absentDays: number;
    paidLeaveDays: number;
    holidays: number;
    holidaysWorked: number;
  };
  originalRawData: IPayslipGetBaseResponseDto;
}

export interface IStoredSalaryAmounts {
  grossSalary?: string | null;
  totalDeductions?: string | null;
  ctc?: string | null;
  employeePf?: string | null;
  employeeEsic?: string | null;
  /** Employee ESIC in change-log snapshots saved before payroll rules */
  esic?: string | null;
  employerPf?: string | null;
  employerEsic?: string | null;
}

/** One salary split slab as shown on the Payroll Rules page. */
export interface ISalarySplitSlabRow {
  label: string;
  basicPercent: number;
  hraPercent: number;
  specialAllowancePercent: number;
}

export interface ISalarySplitSlabFormRow extends Record<string, unknown> {
  upTo: number | null;
  basicPercent: number;
  hraPercent: number;
  specialAllowancePercent: number;
}

/** Payroll rules version form (flat, as the shared form fields hold it). */
export interface IPayrollRulesUiFormDto extends Record<string, unknown> {
  effectiveFrom: Date | null;
  pfEnabled: boolean;
  pfEmployeeRate: number;
  pfEmployerEpfRate: number;
  pfEmployerEpsRate: number;
  pfWageCeiling: number;
  pfEpsWageCeiling: number;
  esicEnabled: boolean;
  esicEmployeeRate: number;
  esicEmployerRate: number;
  esicGrossThreshold: number;
  slabs: ISalarySplitSlabFormRow[];
}

/** One month for a sample gross under a rules version (Payroll Rules page preview). */
export interface IPayrollRulesPreview {
  gross: number;
  basic: number;
  hra: number;
  specialAllowance: number;
  employeePf: number;
  employeeEsic: number;
  totalDeductions: number;
  takeHome: number;
  employerPf: number;
  employerEsic: number;
  ctc: number;
  esicCovered: boolean;
}

export interface IPayrollRulesVersionOption {
  label: string;
  value: string;
}

/** What the payroll rules form starts from: a version (edit / copy) or the rules in force. */
export interface IPayrollRulesFormSource {
  effectiveFrom: string | null;
  editable: boolean;
  rules: IPayrollRules;
}

export interface IPayrollRulesVersionPickerFormDto
  extends Record<string, unknown> {
  version: string | null;
}

/** Whose PF / ESIC share a preview shows: deducted from the employee, or paid by the company. */
export type ESalaryContributionParty = 'employee' | 'employer';
