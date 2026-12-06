import {
  IPayslipGetBaseResponseDto,
  ISalaryStructureGetBaseResponseDto,
  IPayrollRules,
  IPayrollRulesVersion,
} from './payroll.dto';
import { EPayslipStatus } from './payroll.enum';
import { TActivityTimelineTone } from '@shared/types';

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
  attendanceDetails: IPayslipAttendanceView;
  salaryDetails: IPayslipSalaryView;
  statusTimeline: IPayslipTimelineStep[];
  originalRawData: IPayslipGetBaseResponseDto;
}

/** Editable payslip amount fields (PATCH payroll/:id). */
export type TEditPayslipAmountKey =
  | 'basicProrated'
  | 'hraProrated'
  | 'conveyanceAllowanceProrated'
  | 'medicalAllowanceProrated'
  | 'specialAllowanceProrated'
  | 'employeePf'
  | 'esic';

/** One editable amount of the edit payslip dialog. */
export interface IEditPayslipField {
  key: TEditPayslipAmountKey;
  label: string;
  section: 'earnings' | 'deductions';
  /** Shown only when its value is above 0 or it was edited before. */
  hideIfZero?: boolean;
}

export type IEditPayslipUIFormDto = Record<TEditPayslipAmountKey, number> & {
  remarks: string | null;
};

/** Live totals of the edit payslip dialog against the saved payslip. */
export interface IEditPayslipTotals {
  gross: number;
  deductions: number;
  net: number;
  netChange: number;
  /** Amounts typed but not saved yet. */
  changedCount: number;
}

/** One payslip row of the bulk edit sheet. */
export interface IBulkEditPayslipRow {
  id: string;
  name: string;
  employeeId: string;
  payDays: number;
  totalDays: number;
  holidayBonus: number;
  savedNet: number;
  saved: Record<TEditPayslipAmountKey, number>;
  /** Rules amount of components edited earlier (pre-edit value). */
  calculated: Partial<Record<TEditPayslipAmountKey, number>>;
  /** Rules version the payslip was worked out with (null on older payslips). */
  rules: IPayrollRules | null;
  rulesVersionId: string | null;
  rulesFrom: string | null;
  /** Part of earned basic on which PF is due (0 none, 1 all; between when PF started mid-month). */
  pfShare: number;
  esicApplicable: boolean;
  /** Monthly gross of the salary structure: picks the salary split slab. */
  salaryGross: number;
}
/** PF / ESIC rates of the bulk edit sheet (prefilled from the rules, changeable for the month). */
/** Basic / HRA / Special share of one salary split slab (adds up to 100%). */
export interface IBulkEditPayslipSplit {
  basicPercent: number;
  hraPercent: number;
  specialAllowancePercent: number;
}
export type TBulkEditPayslipSplitPart = keyof IBulkEditPayslipSplit;
export interface IBulkEditPayslipRates {
  pfRate: number;
  pfWageCeiling: number;
  esicRate: number;
  /** One per salary split slab, in the rules' slab order. */
  split: IBulkEditPayslipSplit[];
}
/** Rates form: PF / ESIC plus one Basic / HRA / Special trio per slab (split0_basicPercent…). */
export interface IBulkEditPayslipRatesFormDto extends Record<string, unknown> {
  pfRate: number | null;
  pfWageCeiling: number | null;
  esicRate: number | null;
}
/** Which rates differ from the rules for the month. */
export interface IBulkEditPayslipRatesChanged {
  pfRate: boolean;
  pfWageCeiling: boolean;
  esicRate: boolean;
  split: boolean[];
}
/** A salary split slab as the rates popover lists it. */
export interface IBulkEditPayslipSlabView {
  index: number;
  label: string;
  employees: number;
  /** Basic + HRA + Special as typed. */
  total: number;
  valid: boolean;
  changed: boolean;
  rule: IBulkEditPayslipSplit;
}
/** Rules the sheet was prefilled with: the version most payslips of the month used. */
export interface IBulkEditPayslipRulesInfo {
  rates: IBulkEditPayslipRates;
  /** Gross limit of each split slab (null: everything above the one before). */
  slabLimits: (number | null)[];
  effectiveFrom: string | null;
  /** More than one rules version among the payslips of the month. */
  mixedVersions: boolean;
  pfCount: number;
  esicCount: number;
}

/** Live figures of the whole sheet. */
export interface IBulkEditPayslipSummary {
  rowsChanged: number;
  cellsChanged: number;
  netChange: number;
  totalNet: number;
  totalGross: number;
  totalDeductions: number;
  /** Net of every payslip as the payroll rules worked it out (before any manual edit). */
  totalRulesNet: number;
}

/** A payslip of the month that the bulk edit page shows but cannot change. */
export interface IBulkEditLockedPayslip {
  id: string;
  name: string;
  employeeId: string;
  status: string;
  reason: string;
  net: number;
}

export interface IBulkEditPayslipMonthFormDto extends Record<string, unknown> {
  monthYear: Date | null;
}

/** One row of the bulk edit sheet as the form holds it. */
export type IBulkEditPayslipSheetRow = Record<TEditPayslipAmountKey, number>;
/** Which rows the bulk edit sheet shows. */
export type TBulkEditPayslipFilter = 'all' | 'changed' | 'edited' | 'differs';
export interface IBulkEditPayslipFilterOption {
  value: TBulkEditPayslipFilter;
  label: string;
}
/** One sheet row as drawn: the payslip, its live net and what is changed in it. */
export interface IBulkEditPayslipRowView {
  /** Position in the form array (rows can be filtered, the array is not). */
  index: number;
  row: IBulkEditPayslipRow;
  gross: number;
  deductions: number;
  net: number;
  netDelta: number;
  /** Net as the payroll rules worked it out for the month (attendance applied, no edits). */
  rulesNet: number;
  /** Payslip net − rules net: what is paid over (+) or under (−) the rules. */
  rulesDiff: number;
  changed: Partial<Record<TEditPayslipAmountKey, boolean>>;
  changedCount: number;
  editedBefore: boolean;
}

export interface IBulkEditPayslipUIFormDto extends Record<string, unknown> {
  items: IBulkEditPayslipSheetRow[];
  remarks: string | null;
}

export type TPayslipTimelineState = 'done' | 'pending' | 'cancelled' | 'edited';

/** One step of the payslip status timeline: Generated → Approved → Paid (or Cancelled). */
export interface IPayslipTimelineStep {
  key: string;
  label: string;
  state: TPayslipTimelineState;
  at: string | null;
  by: string | null;
  note: string | null;
}

export type TPayslipAttendanceTone =
  | 'present'
  | 'leave'
  | 'holiday'
  | 'absent'
  | 'unpaid'
  | 'worked';

/** One attendance figure; `inBar` ones also draw a slice of the month bar. */
export interface IPayslipAttendanceItemConfig {
  tone: TPayslipAttendanceTone;
  label: string;
  shortLabel: string;
  field: keyof Pick<
    IPayslipGetBaseResponseDto,
    | 'presentDays'
    | 'paidLeaveDays'
    | 'holidays'
    | 'absentDays'
    | 'unpaidLeaveDays'
    | 'holidaysWorked'
  >;
  inBar: boolean;
  /** Hidden from the legend when the count is 0. */
  hideWhenZero: boolean;
}

export interface IPayslipAttendanceItem {
  tone: TPayslipAttendanceTone;
  label: string;
  shortLabel: string;
  value: number;
  percent: number;
}

export interface IPayslipAttendanceView {
  totalDays: number;
  payDays: number;
  lopDays: number;
  bar: IPayslipAttendanceItem[];
  legend: IPayslipAttendanceItem[];
}

/** One salary component (Basic, HRA, PF…) read from a payslip amount field. */
export interface IPayslipSalaryLineConfig {
  label: string;
  field: keyof Pick<
    IPayslipGetBaseResponseDto,
    | 'basicProrated'
    | 'hraProrated'
    | 'conveyanceAllowanceProrated'
    | 'medicalAllowanceProrated'
    | 'specialAllowanceProrated'
    | 'holidayBonus'
    | 'employeePf'
    | 'esic'
    | 'employerPf'
    | 'employerEsic'
  >;
}

export interface IPayslipSalaryLine {
  label: string;
  amount: number;
  /** Amount the payroll rules worked out, when this line was changed by hand. */
  calculated?: number | null;
}

export interface IPayslipSalaryView {
  /** Number of amounts changed by hand (0 = as calculated). */
  editedCount: number;
  gross: number;
  deductions: number;
  net: number;
  lopAmount: number;
  netPercent: number;
  deductionPercent: number;
  earningLines: IPayslipSalaryLine[];
  deductionLines: IPayslipSalaryLine[];
  employerLines: IPayslipSalaryLine[];
  /** Employer PF + ESIC: paid by the company on top of gross. */
  employerTotal: number;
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
  /** Employer PF % of Basic (all of it to PF, none to pension). */
  pfEmployerEpfRate: number;
  pfWageCeiling: number;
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

/** A payroll rules version as a row of the versions table. */
export interface IPayrollRulesVersionRow extends IPayrollRulesVersion {
  /** Who added it, or "—" when unknown. */
  addedBy: string;
}

/** Data handed to the version detail drawer. */
export interface IPayrollRulesVersionDrawerData {
  versionId: string;
}

/** Whose PF / ESIC share a preview shows: deducted from the employee, or paid by the company. */
export type ESalaryContributionParty = 'employee' | 'employer';

// ── Month workflow on the payslip screen: generate → review → approve → pay ──

export type TPayrollFlowActionKey = 'generate' | 'bulkEdit' | 'approve' | 'pay';
export type TPayrollFlowActionTone = 'primary' | 'success' | 'info' | 'warning';
/**
 * next = the one thing to do now · ready = can be done · done = nothing left to do ·
 * waiting = an earlier step comes first · locked = month not over yet.
 */
export type TPayrollFlowActionState =
  | 'next'
  | 'ready'
  | 'done'
  | 'waiting'
  | 'locked';

/** Title and hint of a timeline step; `{count}`, `{total}`, `{month}`, `{amount}`, `{payslips}`, `{drafts}` are filled in. */
export interface IPayrollFlowText {
  title: string;
  hint: string;
}

/** Fixed text of one timeline step, per state. */
export interface IPayrollFlowActionConfig {
  key: TPayrollFlowActionKey;
  label: string;
  icon: string;
  tone: TPayrollFlowActionTone;
  permission: string[];
  ready: IPayrollFlowText;
  done: IPayrollFlowText;
  waiting: IPayrollFlowText;
  locked?: IPayrollFlowText;
}

/** One timeline step worked out for a month. */
export interface IPayrollFlowAction {
  key: TPayrollFlowActionKey;
  index: number;
  label: string;
  icon: string;
  tone: TPayrollFlowActionTone;
  permission: string[];
  state: TPayrollFlowActionState;
  title: string;
  hint: string;
  count: number;
}

/** The workflow of a month: its steps as a timeline, and what to do next. */
export interface IPayrollFlowView {
  actions: IPayrollFlowAction[];
  /** One line on what to do next. */
  headline: string;
  allDone: boolean;
}

// ── Payslip activity timeline drawer ──

/** Data the payslip timeline drawer opens with. */
export interface IPayslipTimelineDrawerData {
  payslipId: string;
  employeeName: string;
  subtitle: string;
  /** Steps known from the list row, shown when the payslip has no logged activity. */
  fallbackSteps: IPayslipTimelineStep[];
}

/** Title, icon and colour of one kind of payslip event. */
export interface IPayslipTimelineEventConfig {
  title: string;
  icon: string;
  tone: TActivityTimelineTone;
}

/** Basic and HRA as a share of gross; Special Allowance is whatever is left. */
export interface ISalarySplitPercents {
  basicPercent: number;
  hraPercent: number;
}

export type TSalarySplitPart = keyof IEarningsFromGross;

/** Label and colour of one part of the gross in the salary split editor. */
export interface ISalarySplitPartConfig {
  key: TSalarySplitPart;
  label: string;
  /** Basic and HRA take a typed %, Special Allowance is the rest. */
  editable: boolean;
  colorClass: string;
}

/** One row of the salary split editor. */
export interface ISalarySplitRow extends ISalarySplitPartConfig {
  percent: number;
  amount: number;
  /** % the payroll rules give this part for the gross (null without rules). */
  rulePercent: number | null;
  /** Highest % that can be typed (HRA cannot take more than Basic leaves). */
  max: number;
}

/** A worked-out line (PF, ESIC…) of the salary structure editor, with how it is worked out. */
export interface ISalaryStatementLine {
  label: string;
  rule: string;
  monthly: number;
}

/** One month on the My Payslips page (approved or paid payslips of the signed-in user). */
export interface IMyPayslipCard {
  id: string;
  month: number;
  year: number;
  /** "Nov 2026" */
  period: string;
  status: EPayslipStatus;
  payDays: number;
  totalDays: number;
  lopDays: number;
  /** Date the salary was paid on (YYYY-MM-DD), once paid. */
  paidOn: string | null;
  salary: IPayslipSalaryView;
}

/** Totals of one year on the My Payslips page. */
export interface IMyPayslipYearSummary {
  year: number;
  count: number;
  gross: number;
  deductions: number;
  net: number;
  /** Net of the payslips already paid. */
  paidNet: number;
}

/** What a My Payslips card does with the payslip PDF. */
export type TMyPayslipPdfAction = 'view' | 'download';

/** The payslip PDF being fetched on My Payslips. */
export interface IMyPayslipPdfRequest {
  id: string;
  action: TMyPayslipPdfAction;
}
