import { uuidField } from '@shared/schemas';
import * as z from 'zod';

/** P&L summary of several projects at once (project list column). */
export const ProjectsPnlSummaryGetRequestSchema = z
  .object({
    siteId: z.array(uuidField).min(1).max(100),
  })
  .strict();

const ProjectPnlSummarySchema = z.looseObject({
  siteId: uuidField,
  /** Money in: received in bank + contractor TDS. */
  revenue: z.number(),
  /** Costs + sales GST. */
  totalProjectCost: z.number(),
  /** Position after all dues: money in − costs − sales GST. */
  netProfit: z.number(),
  profitMarginPercentage: z.number(),
  /** Our money in the project today (negative: more came in than went out). */
  cashInvested: z.number(),
  /** Sales at taxable value + retained advances. */
  invoiceRevenue: z.number().default(0),
  /** Profit on invoices: invoiceRevenue − costs. */
  invoiceProfit: z.number().default(0),
  invoiceProfitMarginPercentage: z.number().default(0),
  salesInvoiceCount: z.number(),
});

export const ProjectsPnlSummaryGetResponseSchema = z.looseObject({
  items: z.array(ProjectPnlSummarySchema),
});
