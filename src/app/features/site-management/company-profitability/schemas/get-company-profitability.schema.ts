import { uuidField } from '@shared/schemas';
import * as z from 'zod';

const monthField = z.string().regex(/^\d{4}-\d{2}$/);

export const CompanyProfitabilityGetRequestSchema = z
  .object({
    /** First and last month, YYYY-MM; every month when left out. */
    fromMonth: monthField.optional(),
    toMonth: monthField.optional(),
  })
  .strict();

/** One project on one day. Bills and costs by their own date, money by when it moved. */
const CompanyPnlRowSchema = z.looseObject({
  /** Null = on no project: office staff, or staff between projects. */
  siteId: uuidField.nullable(),
  /** Salary is on the last day of its month. */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  salesTaxable: z.number(),
  advanceRetained: z.number(),
  purchaseTaxable: z.number(),
  nonCreditableGst: z.number(),
  advanceLoss: z.number(),
  salary: z.number(),
  expense: z.number(),
  fuel: z.number(),
  cashIn: z.number(),
  cashOut: z.number(),
  netReceivable: z.number(),
  receivableSettled: z.number(),
  stillToReceive: z.number(),
  stillToPay: z.number(),
});

export const CompanyProfitabilityGetResponseSchema = z.looseObject({
  projects: z.array(
    z.looseObject({
      siteId: uuidField,
      name: z.string(),
      status: z.string(),
    })
  ),
  rows: z.array(CompanyPnlRowSchema),
});
