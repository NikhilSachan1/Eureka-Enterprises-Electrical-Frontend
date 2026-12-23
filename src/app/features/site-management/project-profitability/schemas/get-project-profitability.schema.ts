import { onlyDateStringField, uuidField } from '@shared/schemas';
import * as z from 'zod';

export const ProjectProfitabilityGetRequestSchema = z
  .object({
    projectName: uuidField,
  })
  .strict()
  .transform(({ projectName }) => {
    return {
      siteId: projectName,
    };
  });

/** One invoice with its tax split and what has been settled against it. */
const InvoiceFinancialsSchema = z.looseObject({
  // "No invoice" entries carry no number.
  invoiceNumber: z
    .string()
    .nullable()
    .transform(value => {
      const number = value?.trim();
      // "No invoice" entries carry an empty or missing number.
      return number !== undefined && number !== '' ? number : 'No invoice no.';
    }),
  invoiceDate: onlyDateStringField,
  poNumber: z.string(),
  taxableAmount: z.number(),
  gstAmount: z.number(),
  tdsAmount: z.number(),
  /** Taxable + GST. */
  invoiceAmount: z.number(),
  settledAmount: z.number(),
  outstandingAmount: z.number(),
  isGstHold: z.boolean(),
});

const SalesInvoiceSummaryItemSchema = InvoiceFinancialsSchema.extend({
  clientName: z.string(),
});

const VendorInvoiceSummaryItemSchema = InvoiceFinancialsSchema.extend({
  vendorName: z.string(),
  vendorType: z.string().nullable(),
});

const EmployeeCostSummarySchema = z.looseObject({
  employeeName: z.string(),
  employeeCode: z.string().nullable(),
  workingDays: z.number(),
  perDayCost: z.number(),
  allocatedAmount: z.number(),
});

const RegularExpenseEmployeeWiseSummarySchema = z.looseObject({
  employeeName: z.string(),
  employeeCode: z.string(),
  expenseType: z.string(),
  expenseAmount: z.number(),
});

const FuelExpenseEmployeeWiseSummarySchema = z.looseObject({
  employeeName: z.string(),
  employeeCode: z.string(),
  vehicleNumber: z.string(),
  expenseAmount: z.number(),
});

/** Per employee: money given for expenses / fuel, and what they spent. */
const StaffMoneySummarySchema = z.looseObject({
  employeeName: z.string(),
  employeeCode: z.string().nullable(),
  expenseGiven: z.number(),
  expenseSpent: z.number(),
  fuelGiven: z.number(),
  fuelSpent: z.number(),
  /** Given − spent: still with the employee (negative: we still owe them). */
  balance: z.number(),
});

const CategoryWiseSummarySchema = z.looseObject({
  categoryName: z.string(),
  amount: z.number(),
});

const SalesSummarySchema = z.looseObject({
  totalSalesPOValue: z.number(),
  totalSalesPOCount: z.number(),
  totalSalesInvoicedAmount: z.number(),
  totalSalesInvoiceCount: z.number(),
  salesUnbilledAmount: z.number(),
  billingCompletionPercentage: z.number(),
  salesInvoiceSummary: z.looseObject({
    invoiceSummary: z.array(SalesInvoiceSummaryItemSchema),
  }),
});

const PurchaseSummarySchema = z.looseObject({
  totalPurchasePOValue: z.number(),
  totalPurchasePOCount: z.number(),
  totalVendorInvoicedAmount: z.number(),
  /** GST on freelancer (non-registered) vendor invoices — no input credit, so it is a cost. */
  nonCreditableGstAmount: z.number(),
  totalVendorInvoiceCount: z.number(),
  pendingVendorBillingAmount: z.number(),
  purchaseBillingCompletionPercentage: z.number(),
  vendorInvoiceSummary: z.looseObject({
    invoiceSummary: z.array(VendorInvoiceSummaryItemSchema),
  }),
});

export const ProjectProfitabilityGetResponseSchema = z.looseObject({
  metaSummary: z.looseObject({
    salesSummary: SalesSummarySchema,
    purchaseSummary: PurchaseSummarySchema,
  }),
  expenseSummary: z.looseObject({
    employeeCost: z.looseObject({
      totalEmployeeCost: z.number(),
      employeeWiseSummary: z.array(EmployeeCostSummarySchema),
    }),
    operationalExpense: z.looseObject({
      /** Money given to site staff for expenses and fuel — what counts in the P&L. */
      totalOperationalExpense: z.number(),
      totalGiven: z.number().default(0),
      /** Approved expenses and fuel fills (information). */
      totalSpent: z.number().default(0),
      /** Given − spent: still with site staff (negative: we still owe them). */
      balanceWithStaff: z.number().default(0),
      staffWiseSummary: z.array(StaffMoneySummarySchema).default([]),
      regularExpense: z.looseObject({
        /** Spent: approved expenses. */
        totalRegularExpense: z.number(),
        /** Given: settlement payments to site staff. */
        totalGiven: z.number().default(0),
        employeeWiseSummary: z.array(RegularExpenseEmployeeWiseSummarySchema),
        categoryWiseSummary: z.array(CategoryWiseSummarySchema),
      }),
      fuelExpense: z.looseObject({
        /** Spent: approved fuel fills. */
        totalFuelExpense: z.number(),
        /** Given: fuel credits plus fills on the company petro card. */
        totalGiven: z.number().default(0),
        employeeWiseSummary: z.array(FuelExpenseEmployeeWiseSummarySchema),
      }),
    }),
  }),
  paymentSummary: z.looseObject({
    salesPaymentSummary: z.looseObject({
      totalInvoicedAmount: z.number(),
      tdsDeductedAmount: z.number(),
      netReceivableAmount: z.number(),
      totalPaymentReceived: z.number(),
      advanceAdjustedAmount: z.number(),
      outstandingReceivableAmount: z.number(),
    }),
    purchasePaymentSummary: z.looseObject({
      totalVendorInvoiceAmount: z.number(),
      tdsDeductedAmount: z.number(),
      netPayableAmount: z.number(),
      totalPaymentPaid: z.number(),
      advanceAdjustedAmount: z.number(),
      /** Advance already paid to vendors, not yet adjusted against an invoice. */
      advanceUnadjustedAmount: z.number(),
      /** Advance balances the vendors paid back (refunds received in bank). */
      advanceRefundedAmount: z.number().default(0),
      /** Advance balances booked as loss (approved). */
      advanceLossAmount: z.number().default(0),
      outstandingPayableAmount: z.number(),
    }),
  }),
  /**
   * net = money in − money out − govt dues. GST counts in full as soon as a sales invoice is
   * raised; vendor GST comes back as credit.
   */
  profitabilitySummary: z.looseObject({
    basis: z.string(),
    moneyIn: z.looseObject({
      /** Received in bank from the contractor, GST included. */
      bankReceived: z.number(),
      /** TDS the contractor deducted on our invoices — our credit in Form 26AS. */
      contractorTds: z.number(),
      total: z.number(),
    }),
    moneyOut: z.looseObject({
      /** Paid to vendors by bank (invoices, GST releases, advances) less refunds. */
      vendorPaid: z.number(),
      vendorRefunded: z.number(),
      employeeCost: z.number(),
      /** Given to site staff for expenses (settlement payments). */
      expenseGiven: z.number(),
      /** Given for fuel: fuel credits plus company petro card fills. */
      fuelGiven: z.number(),
      total: z.number(),
    }),
    govtDues: z.looseObject({
      /** GST on our sales invoices. */
      outputGst: z.number(),
      /** GST on vendor invoices we claim back (none from a freelancer). */
      inputGstCredit: z.number(),
      /** outputGst − inputGstCredit; negative when vendor credit is more. */
      gstPayable: z.number(),
      /** TDS we deducted from vendors and deposit. */
      vendorTds: z.number(),
      total: z.number(),
    }),
    netProfit: z.number(),
    /** Net on money in. */
    profitMarginPercentage: z.number(),
    receiptCount: z.number(),
    paymentCount: z.number(),
    /** GST on freelancer invoices: no credit, stays in what we paid them. */
    nonCreditableGst: z.number(),
  }),
});
