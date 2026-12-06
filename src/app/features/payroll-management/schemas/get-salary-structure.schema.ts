import * as z from 'zod';
import {
  AuditSchema,
  FilterSchema,
  onlyDateStringField,
  UserSchema,
  uuidField,
} from '@shared/schemas';
import { makeFieldsNullable, transformDateFormat } from '@shared/utility';

const { sortOrder, sortField, pageSize, page } = FilterSchema.shape;

export const SalaryStructureGetRequestSchema = z
  .object({
    sortOrder,
    sortField,
    pageSize,
    page,
    employeeName: z.string().optional(),
    /** Structures in effect on this day (the selected FY's last day, or today). */
    asOfDate: z.date().optional(),
  })
  .strict()
  .transform(({ employeeName, asOfDate, ...rest }) => {
    return {
      ...rest,
      userId: employeeName,
      asOfDate: asOfDate ? transformDateFormat(asOfDate) : undefined,
    };
  });

export const salaryStructureSchema = z.looseObject({
  basic: z.string(),
  hra: z.string(),
  conveyanceAllowance: z.string().nullable(),
  medicalAllowance: z.string().nullable(),
  specialAllowance: z.string().nullable(),
  /** PF deducted for this employee; amounts come from the payroll rules. */
  pfApplicable: z.boolean().optional(),
  // Older change-history snapshots still carry these (before payroll rules).
  foodAllowance: z.string().nullish(),
  employeePf: z.string().nullish(),
  employerPf: z.string().nullish(),
  esic: z.string().nullish(),
  grossSalary: z.string(),
  employeeEsic: z.string().nullish(),
  employerEsic: z.string().nullish(),
  totalDeductions: z.string(),
  netSalary: z.string(),
  ctc: z.string(),
  effectiveFrom: onlyDateStringField,
});

export const SalaryStructureGetBaseResponseSchema = z.looseObject({
  id: uuidField,
  userId: uuidField,
  ...salaryStructureSchema.shape,
  effectiveTo: onlyDateStringField.nullable(),
  /** Monthly food allowance paid to the employee (own amount or company amount). */
  foodAllowanceMonthly: z.number().optional(),
  isActive: z.boolean(),
  incrementPercentage: z.string().nullable(),
  incrementType: z.string(),
  previousStructureId: uuidField.nullable(),
  remarks: z.string().nullable(),
  user: makeFieldsNullable(UserSchema).nullable(),
  createdByUser: UserSchema,
  updatedByUser: makeFieldsNullable(UserSchema).nullable(),
  ...AuditSchema.shape,
});

export const SalaryStructureGetResponseSchema = z.looseObject({
  records: z.array(SalaryStructureGetBaseResponseSchema),
  totalRecords: z.number().int().nonnegative(),
});
