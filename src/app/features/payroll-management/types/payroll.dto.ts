import * as z from 'zod';
import {
  SalaryStructureGetRequestSchema,
  EditPayrollPaymentRequestSchema,
  EditPayrollPaymentResponseSchema,
  SalaryStructureGetResponseSchema,
  SalaryStructureGetBaseResponseSchema,
  SalaryIncrementAddResponseSchema,
  SalaryIncrementAddRequestSchema,
  SalaryEditRequestSchema,
  SalaryEditResponseSchema,
  PayslipGetRequestSchema,
  PayslipGetResponseSchema,
  PayslipGetBaseResponseSchema,
  ActionPayrollResponseSchema,
  ActionPayrollRequestSchema,
  GeneratePayrollResponseSchema,
  GeneratePayrollRequestSchema,
  PayrollMonthSummaryRequestSchema,
  PayrollBankReportRequestSchema,
  PayrollTimelineLogSchema,
  PayrollTimelineGetResponseSchema,
  PayrollMonthSummaryResponseSchema,
  PayrollRulesGetResponseSchema,
  PayrollRulesVersionsGetResponseSchema,
  PayrollRulesVersionsGetRequestSchema,
  PayrollRulesVersionDetailGetResponseSchema,
  PayrollRulesVersionSaveRequestSchema,
  PayrollRulesVersionSaveResponseSchema,
  CompanyFoodAllowanceGetResponseSchema,
  CompanyFoodAllowanceUpdateRequestSchema,
  CompanyFoodAllowanceUpdateResponseSchema,
  FoodAllowanceListGetResponseSchema,
  FoodAllowanceUpdateRequestSchema,
  FoodAllowanceUpdateResponseSchema,
  FoodAllowanceListGetRequestSchema,
  PayslipPatchRequestSchema,
  PayslipBulkEditRequestSchema,
  PayrollRulesApplyRequestSchema,
  PayrollRulesApplyResponseSchema,
} from '../schemas';
import {
  SalaryStructureHistoryGetRequestSchema,
  SalaryStructureHistoryGetResponseSchema,
} from '../schemas/get-salary-change-history.schema';
import { FoodAllowanceHistoryGetResponseSchema } from '../schemas/food-allowance.schema';
import { ISalaryGrossUiFormField } from './payroll.interface';

/**
 * Salary Structure History
 */
export type ISalaryStructureHistoryGetFormDto = z.input<
  typeof SalaryStructureHistoryGetRequestSchema
>;
export type ISalaryStructureHistoryGetRequestDto = z.infer<
  typeof SalaryStructureHistoryGetRequestSchema
>;
export type ISalaryStructureHistoryGetResponseDto = z.infer<
  typeof SalaryStructureHistoryGetResponseSchema
>;

/**
 * Salary Structure
 */

export type ISalaryStructureGetRequestDto = z.infer<
  typeof SalaryStructureGetRequestSchema
>;
export type ISalaryStructureGetFormDto = z.input<
  typeof SalaryStructureGetRequestSchema
>;
export type ISalaryStructureGetResponseDto = z.infer<
  typeof SalaryStructureGetResponseSchema
>;
export type ISalaryStructureGetBaseResponseDto = z.infer<
  typeof SalaryStructureGetBaseResponseSchema
>;

/**
 * Salary Increment
 */
export type ISalaryIncrementAddRequestDto = z.infer<
  typeof SalaryIncrementAddRequestSchema
>;
export type ISalaryIncrementAddFormDto = z.input<
  typeof SalaryIncrementAddRequestSchema
>;
export type ISalaryIncrementAddResponseDto = z.infer<
  typeof SalaryIncrementAddResponseSchema
>;

/**
 * Salary Edit
 */
export type ISalaryEditRequestDto = z.infer<typeof SalaryEditRequestSchema>;
export type ISalaryEditFormDto = z.input<typeof SalaryEditRequestSchema>;
export type ISalaryEditUiFormDto = ISalaryEditFormDto &
  ISalaryGrossUiFormField &
  Record<string, unknown>;
export type ISalaryEditResponseDto = z.infer<typeof SalaryEditResponseSchema>;
export type ISalaryIncrementAddUiFormDto = ISalaryIncrementAddFormDto &
  ISalaryGrossUiFormField &
  Record<string, unknown>;

/**
 * Payslip
 */
export type IPayslipGetRequestDto = z.infer<typeof PayslipGetRequestSchema>;
export type IPayslipGetFormDto = z.input<typeof PayslipGetRequestSchema>;
export type IPayslipGetResponseDto = z.infer<typeof PayslipGetResponseSchema>;
export type IPayslipGetBaseResponseDto = z.infer<
  typeof PayslipGetBaseResponseSchema
>;

/**
 * Action Payroll
 */
export type IActionPayrollRequestDto = z.infer<
  typeof ActionPayrollRequestSchema
>;
export type IActionPayrollFormDto = z.input<typeof ActionPayrollRequestSchema>;
export type IActionPayrollUIFormDto = Pick<
  IActionPayrollFormDto,
  'comment' | 'paidFromAccount' | 'paidOn'
>;
export type IActionPayrollResponseDto = z.infer<
  typeof ActionPayrollResponseSchema
>;

/**
 * Month summary (generate → review → approve → pay)
 */
export type IPayrollMonthSummaryFormDto = z.input<
  typeof PayrollMonthSummaryRequestSchema
>;
export type IPayrollMonthSummaryResponseDto = z.infer<
  typeof PayrollMonthSummaryResponseSchema
>;

/**
 * Payslip activity timeline
 */
export type IPayrollTimelineLogDto = z.infer<typeof PayrollTimelineLogSchema>;
export type IPayrollTimelineGetResponseDto = z.infer<
  typeof PayrollTimelineGetResponseSchema
>;

/**
 * Salary bank report (PDF for the bank)
 */
export type IPayrollBankReportFormDto = z.input<
  typeof PayrollBankReportRequestSchema
>;

/**
 * Generate Payroll
 */
export type IGeneratePayrollRequestDto = z.infer<
  typeof GeneratePayrollRequestSchema
>;
export type IGeneratePayrollFormDto = z.input<
  typeof GeneratePayrollRequestSchema
>;
export type IGeneratePayrollResponseDto = z.infer<
  typeof GeneratePayrollResponseSchema
>;

/**
 * Payroll rules in force
 */
export type IPayrollRulesGetResponseDto = z.infer<
  typeof PayrollRulesGetResponseSchema
>;
export type IPayrollRules = IPayrollRulesGetResponseDto['rules'];
export type IPayrollRulesVersionsGetResponseDto = z.infer<
  typeof PayrollRulesVersionsGetResponseSchema
>;
export type IPayrollRulesVersion =
  IPayrollRulesVersionsGetResponseDto['records'][number];
export type IPayrollRulesVersionsGetRequestDto = z.infer<
  typeof PayrollRulesVersionsGetRequestSchema
>;
export type IPayrollRulesVersionDetail = z.infer<
  typeof PayrollRulesVersionDetailGetResponseSchema
>;
export type IPayrollRulesVersionSaveRequestDto = z.infer<
  typeof PayrollRulesVersionSaveRequestSchema
>;
export type IPayrollRulesVersionSaveResponseDto = z.infer<
  typeof PayrollRulesVersionSaveResponseSchema
>;
export type IPayrollRulesApplyFormDto = z.input<
  typeof PayrollRulesApplyRequestSchema
>;
export type IPayrollRulesApplyResponseDto = z.infer<
  typeof PayrollRulesApplyResponseSchema
>;

/**
 * Food allowance (employee-level, not part of the salary structure)
 */
export type ICompanyFoodAllowanceUpdateFormDto = z.input<
  typeof CompanyFoodAllowanceUpdateRequestSchema
>;
export type ICompanyFoodAllowanceUpdateResponseDto = z.infer<
  typeof CompanyFoodAllowanceUpdateResponseSchema
>;
export type ICompanyFoodAllowanceGetResponseDto = z.infer<
  typeof CompanyFoodAllowanceGetResponseSchema
>;
export type IFoodAllowanceListGetResponseDto = z.infer<
  typeof FoodAllowanceListGetResponseSchema
>;
export type IFoodAllowanceRow =
  IFoodAllowanceListGetResponseDto['records'][number];
export type IFoodAllowanceListGetRequestDto = z.infer<
  typeof FoodAllowanceListGetRequestSchema
>;
export type IFoodAllowanceUpdateFormDto = z.input<
  typeof FoodAllowanceUpdateRequestSchema
>;
export type IFoodAllowanceUpdateResponseDto = z.infer<
  typeof FoodAllowanceUpdateResponseSchema
>;
export type IFoodAllowanceHistoryGetResponseDto = z.infer<
  typeof FoodAllowanceHistoryGetResponseSchema
>;
export type IFoodAllowanceHistoryItem =
  IFoodAllowanceHistoryGetResponseDto[number];

/**
 * Edit DRAFT payslip
 */
export type IPayslipPatchRequestDto = z.infer<typeof PayslipPatchRequestSchema>;
export type IPayslipBulkEditRequestDto = z.infer<
  typeof PayslipBulkEditRequestSchema
>;
export type IPayslipBulkEditItemDto =
  IPayslipBulkEditRequestDto['items'][number];
export interface IPayslipManualOverride {
  original: number;
  value: number;
  editedBy: string;
  editedAt: string;
}

export type IEditPayrollPaymentFormDto = z.input<
  typeof EditPayrollPaymentRequestSchema
>;
export type IEditPayrollPaymentUIFormDto = Omit<
  IEditPayrollPaymentFormDto,
  'payrollIds'
>;
export type IEditPayrollPaymentResponseDto = z.infer<
  typeof EditPayrollPaymentResponseSchema
>;
