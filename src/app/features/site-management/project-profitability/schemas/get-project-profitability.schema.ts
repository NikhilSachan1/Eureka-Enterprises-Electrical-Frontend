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
  /** TDS of this invoice verified in Form 26AS. */
  tdsVerifiedAmount: z.number(),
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

/** One payment behind `profitabilitySummary.cash`. */
const CashEntrySchema = z.looseObject({
  /** GST and TDS_CREDIT (the contractor's TDS) move when verified in their registers. */
  kind: z.enum([
    'CONTRACTOR',
    'VENDOR',
    'TDS',
    'SALARY',
    'EXPENSE',
    'FUEL',
    'GST',
    'TDS_CREDIT',
  ]),
  /** IN = came to us, OUT = we paid. A refund goes the other way of its kind. */
  direction: z.enum(['IN', 'OUT']),
  date: onlyDateStringField.nullable(),
  amount: z.number(),
  partyName: z.string().nullable(),
  invoiceNumber: z.string().nullable(),
  advanceNumber: z.string().nullable(),
  /** Held GST released or received on its own. */
  isGst: z.boolean(),
  utrNumber: z.string().nullable(),
  paymentMode: z.string().nullable(),
  /** Month of the salary or TDS, YYYY-MM. */
  period: z.string().nullable(),
  /** Days on the site the salary is for. */
  days: z.number().nullable(),
});

export const ProjectProfitabilityGetResponseSchema = z.looseObject({
  /** Every payment, oldest first. */
  cashEntries: z.array(CashEntrySchema),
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
      /** Contractor advance received in bank, not yet adjusted against an invoice. */
      advanceUnadjustedAmount: z.number().default(0),
      /** Contractor advance balances we paid back (refunds paid from bank). */
      advanceRefundedAmount: z.number().default(0),
      /** Contractor advance balances we kept (retained, approved). */
      advanceRetainedAmount: z.number().default(0),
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
   * net = money in − costs − sales GST. Purchases count at taxable value: vendor GST comes back
   * as credit. Sales GST counts in full as soon as a sales invoice is raised.
   */
  profitabilitySummary: z.looseObject({
    basis: z.string(),
    moneyIn: z.looseObject({
      /** Received in bank from the contractor against invoices, GST included (advance receipts not). */
      bankReceived: z.number(),
      /** TDS the contractor deducted on our invoices — our credit in Form 26AS. */
      contractorTds: z.number(),
      /** Contractor advance adjusted against our invoices: money in once adjusted. */
      contractorAdvanceAdjusted: z.number().default(0),
      /** Contractor advance we kept (retained, approved): money in. */
      contractorAdvanceRetained: z.number().default(0),
      total: z.number(),
    }),
    costs: z.looseObject({
      /** Vendor invoices at taxable value (before GST), paid or not. */
      purchaseTaxable: z.number(),
      /** GST on freelancer invoices: no credit, so it is a cost. */
      nonCreditableGst: z.number(),
      /** Vendor advances written off. */
      advanceLoss: z.number(),
      employeeCost: z.number(),
      /** Given to site staff for expenses (settlement payments). */
      expenseGiven: z.number(),
      /** Given for fuel: fuel credits plus company petro card fills. */
      fuelGiven: z.number(),
      total: z.number(),
    }),
    /** GST on our sales invoices. */
    salesGst: z.number(),
    /** Position after all dues: money in − costs − sales GST, paid or not. */
    netProfit: z.number(),
    /** Net on money in. */
    profitMarginPercentage: z.number(),
    /** The project's real profit: sales at taxable value + retained advances − costs. */
    invoiceProfit: z.looseObject({
      salesTaxable: z.number(),
      contractorAdvanceRetained: z.number(),
      revenue: z.number(),
      costs: z.number(),
      profit: z.number(),
      marginPercentage: z.number(),
    }),
    /** Our money in the project today: only what moved through the bank or was handed over. */
    cash: z.looseObject({
      /** From the contractor, advances and verified TDS included, less what we gave back. */
      cashIn: z.number(),
      /** The verified TDS in cashIn. */
      tdsCredit: z.number(),
      cashOut: z.looseObject({
        /** Paid to vendors, GST and advances included, less refunds. */
        vendors: z.number(),
        /** Vendor TDS deposited with the government by challan. */
        tdsDeposited: z.number(),
        /** Verified GST of our bills less verified GST of vendor bills. */
        gstPaid: z.number(),
        /** Salary already paid (approved but unpaid left out). */
        salaryPaid: z.number(),
        expenseGiven: z.number(),
        fuelGiven: z.number(),
        total: z.number(),
      }),
      /** cashOut.total − cashIn; negative when more came in than went out. */
      invested: z.number(),
    }),
    receiptCount: z.number(),
    salesInvoiceCount: z.number(),
    purchaseInvoiceCount: z.number(),
    /** Information: GST return position. */
    gst: z.looseObject({
      salesGst: z.number(),
      /** GST on vendor invoices we claim back (none from a freelancer). */
      inputGstCredit: z.number(),
      /** Of the two above, verified in the GST register. */
      salesGstVerified: z.number(),
      vendorGstVerified: z.number(),
      /** salesGst − inputGstCredit; negative when vendor credit is more. */
      gstPayable: z.number(),
    }),
    /**
     * Information: vendor bills vs bank — invoiced − TDS − still to pay + advance with vendors
     * + advance written off ≈ paid by bank.
     */
    vendorBank: z.looseObject({
      invoiced: z.number(),
      tdsDeducted: z.number(),
      stillToPay: z.number(),
      advanceWithVendors: z.number(),
      advanceLoss: z.number(),
      /** Paid to vendors by bank, less refunds. */
      paidByBank: z.number(),
      refunded: z.number(),
      paymentCount: z.number(),
    }),
    /** Where the vendor advance paid by bank stands: paid − adjusted − refunded − loss = open. */
    vendorAdvance: z
      .looseObject({
        paidAmount: z.number(),
        adjustedAmount: z.number(),
        refundedAmount: z.number(),
        lossAmount: z.number(),
        /** Still with vendors: not a cost until an invoice adjusts it. */
        advanceAmount: z.number(),
        advanceCount: z.number(),
      })
      .default({
        paidAmount: 0,
        adjustedAmount: 0,
        refundedAmount: 0,
        lossAmount: 0,
        advanceAmount: 0,
        advanceCount: 0,
      }),
    /**
     * Where the contractor advance received in bank stands: received − adjusted − refunded −
     * retained = open. Open advance is not money in until adjusted or retained.
     */
    contractorAdvance: z
      .looseObject({
        receivedAmount: z.number(),
        adjustedAmount: z.number(),
        refundedAmount: z.number(),
        retainedAmount: z.number(),
        advanceAmount: z.number(),
        advanceCount: z.number(),
      })
      .default({
        receivedAmount: 0,
        adjustedAmount: 0,
        refundedAmount: 0,
        retainedAmount: 0,
        advanceAmount: 0,
        advanceCount: 0,
      }),
  }),
});
