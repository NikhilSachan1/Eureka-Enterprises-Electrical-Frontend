import { FormArray, FormControl, FormGroup } from '@angular/forms';
import {
  IPayslipGetBaseResponseDto,
  ISalaryStructureGetBaseResponseDto,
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

export interface ISalarySplitSlabForm {
  upTo: FormControl<number | null>;
  basicPercent: FormControl<number>;
  hraPercent: FormControl<number>;
  specialAllowancePercent: FormControl<number>;
}

export interface IPayrollRulesForm {
  effectiveFrom: FormControl<Date | null>;
  pf: FormGroup<{
    enabled: FormControl<boolean>;
    employeeRate: FormControl<number>;
    employerEpfRate: FormControl<number>;
    employerEpsRate: FormControl<number>;
    wageCeiling: FormControl<number>;
    epsWageCeiling: FormControl<number>;
  }>;
  esic: FormGroup<{
    enabled: FormControl<boolean>;
    employeeRate: FormControl<number>;
    employerRate: FormControl<number>;
    grossThreshold: FormControl<number>;
  }>;
  slabs: FormArray<FormGroup<ISalarySplitSlabForm>>;
}
