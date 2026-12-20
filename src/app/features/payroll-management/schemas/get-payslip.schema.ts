import * as z from 'zod';
import {
  AuditSchema,
  FilterSchema,
  isoDateTimeField,
  UserSchema,
  uuidField,
} from '@shared/schemas';
import { EPayslipStatus } from '../types/payroll.enum';
import { dateField } from '@shared/schemas/common.schema';
import { PayrollRulesSchema } from './payroll-rules.schema';

const { sortOrder, sortField, pageSize, page } = FilterSchema.shape;

/** Name of the person who moved a payslip through a status (list timeline). */
const PayslipActorSchema = z
  .looseObject({
    id: uuidField,
    firstName: z.string(),
    lastName: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

export const PayslipGetRequestSchema = z
  .object({
    sortOrder,
    sortField,
    pageSize,
    page,
    employeeName: z.string().optional(),
    monthYear: dateField.optional(),
    payrollStatus: z.enum(EPayslipStatus).optional(),
    /** "2026-2027": only payslips of that FY. */
    financialYear: z.string().optional(),
  })
  .strict()
  .transform(({ employeeName, monthYear, payrollStatus, ...rest }) => {
    return {
      ...rest,
      userId: employeeName,
      ...(monthYear && {
        month: monthYear.getMonth() + 1,
        year: monthYear.getFullYear(),
      }),
      status: payrollStatus,
    };
  });

export const PayslipGetBaseResponseSchema = z.looseObject({
  ...AuditSchema.shape,
  id: uuidField,
  userId: uuidField,
  salaryStructureId: uuidField,
  month: z.number().int().nonnegative(),
  year: z.number().int().nonnegative(),
  totalDays: z.number().int().nonnegative(),
  presentDays: z.number().int().nonnegative(),
  absentDays: z.number().int().nonnegative(),
  paidLeaveDays: z.number().int().nonnegative(),
  unpaidLeaveDays: z.number().int().nonnegative(),
  holidays: z.number().int().nonnegative(),
  holidaysWorked: z.number().int().nonnegative(),
  /** present + half day × 0.5 + paid leave + holidays */
  payDays: z.string(),
  /** absent + unpaid leave + half of half days */
  lopDays: z.string(),
  /** Salary not earned for the LOP days (already left out of earnings) */
  lopAmount: z.string(),
  basicProrated: z.string(),
  hraProrated: z.string(),
  conveyanceAllowanceProrated: z.string(),
  medicalAllowanceProrated: z.string(),
  specialAllowanceProrated: z.string(),
  employeePf: z.string(),
  employerPf: z.string(),
  esic: z.string(),
  employerEsic: z.string(),
  /** Earned basic PF is worked out on, up to the wage ceiling. */
  pfWage: z.string(),
  /** Earned basic ESIC is worked out on (0 when not covered). */
  esicWage: z.string(),
  holidayBonus: z.string(),
  leaveDetails: z
    .array(
      z.looseObject({
        leaveCategory: z.string(),
        leaveType: z.string(),
        count: z.number(),
      })
    )
    .nullable(),
  halfDays: z.string(),
  grossEarnings: z.string(),
  totalDeductions: z.string(),
  netPayable: z.string(),
  status: z.enum(EPayslipStatus).default(EPayslipStatus.DRAFT),
  generatedAt: isoDateTimeField,
  approvedAt: isoDateTimeField.nullable(),
  approvedBy: uuidField.nullable(),
  paidAt: isoDateTimeField.nullable(),
  paidBy: uuidField.nullable().optional(),
  /** Mark as paid: company account and the date it was paid on (YYYY-MM-DD). */
  paidFromAccountId: uuidField.nullable().optional(),
  paidOn: z.string().nullable().optional(),
  paidFromAccount: z
    .looseObject({
      accountName: z.string().nullable().optional(),
      accountNumber: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  cancelledAt: isoDateTimeField.nullable().optional(),
  cancelledBy: uuidField.nullable().optional(),
  /** Cancelled, and the employee already has a newer payslip for this month. */
  hasActivePayroll: z.boolean().optional(),
  generator: PayslipActorSchema,
  approver: PayslipActorSchema,
  payer: PayslipActorSchema,
  canceller: PayslipActorSchema,
  remarks: z.string().nullable(),
  /**
   * How the payslip was worked out: the rules version and the salary segments. Older payslips
   * may not have it (or have another shape): it is then null, never a validation error.
   */
  calculation: z
    .looseObject({
      rulesVersion: z.looseObject({
        id: z.string(),
        effectiveFrom: z.string().nullable(),
      }),
      rules: PayrollRulesSchema,
      segments: z.array(
        z.looseObject({
          components: z.looseObject({ basic: z.coerce.number() }),
          pfApplicable: z.boolean(),
        })
      ),
      esicApplicable: z.boolean(),
    })
    .nullable()
    .optional()
    .catch(null),
  /** Latest manual edit since the payslip was (re)generated. */
  lastEdit: z
    .looseObject({
      at: isoDateTimeField,
      by: z.string().nullable(),
      remarks: z.string().nullable(),
      edits: z.number(),
    })
    .nullable()
    .optional(),
  manualOverrides: z
    .record(
      z.string(),
      z.looseObject({
        original: z.number(),
        value: z.number(),
        editedBy: z.string(),
        editedAt: z.string(),
      })
    )
    .nullable()
    .optional(),
  user: UserSchema.nullable(),
  salaryStructure: z.object({
    id: uuidField,
    grossSalary: z.string(),
    netSalary: z.string(),
  }),
});

export const PayslipGetResponseSchema = z.looseObject({
  records: z.array(PayslipGetBaseResponseSchema),
  totalRecords: z.number().int().nonnegative(),
});

export const PayslipPatchRequestSchema = z.object({
  basicProrated: z.number().min(0).optional(),
  hraProrated: z.number().min(0).optional(),
  conveyanceAllowanceProrated: z.number().min(0).optional(),
  medicalAllowanceProrated: z.number().min(0).optional(),
  specialAllowanceProrated: z.number().min(0).optional(),
  employeePf: z.number().min(0).optional(),
  esic: z.number().min(0).optional(),
  remarks: z.string().optional(),
});

/** Many DRAFT payslips at once: only changed amounts per payslip, one shared reason. */
export const PayslipBulkEditRequestSchema = z.object({
  items: z
    .array(
      PayslipPatchRequestSchema.omit({ remarks: true }).extend({
        id: uuidField,
      })
    )
    .min(1),
  remarks: z.string().optional(),
});
