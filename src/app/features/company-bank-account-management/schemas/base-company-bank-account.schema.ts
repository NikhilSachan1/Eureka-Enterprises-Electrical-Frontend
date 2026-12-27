import { uuidField } from '@shared/schemas';
import * as z from 'zod';

export const CompanyBankAccountBaseSchema = z.looseObject({
  id: uuidField,
  accountHolderName: z.string().min(1),
  bankName: z.string().min(1),
  accountNumber: z.string().min(1),
  ifscCode: z.string().min(1),
  branchName: z.string().nullable(),
  isActive: z.boolean(),
  /** The system TDS Bank Account: TDS only, locked (no edit, status change or delete). */
  isTdsAccount: z.boolean().default(false),
});

export const CompanyBankAccountUpsertShapeSchema = z
  .object({
    bankName: z.string().min(1),
    accountHolderName: z.string().min(1),
    accountNumber: z.string().min(1),
    ifscCode: z.string().min(1),
    branchName: z.string().min(1),
  })
  .strict();
