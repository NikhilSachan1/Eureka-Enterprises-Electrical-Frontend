import * as z from 'zod';
import { FilterSchema, uuidField } from '@shared/schemas';
import {
  EClearanceItem,
  EFinalSettlementEventKind,
  EFinalSettlementStatus,
  ESettlementDayState,
  ESettlementLineKind,
  ESettlementPayslipState,
} from '../types/final-settlement.enum';
import {
  EExitType,
  EShortNoticeAction,
} from '@features/resignation-management/types/resignation.enum';

const { sortOrder, sortField, pageSize, page, search } = FilterSchema.shape;

const requiredText = z.string().trim().min(1);
const optionalText = z
  .string()
  .nullable()
  .optional()
  .transform(text => (text?.trim() ? text.trim() : undefined));

// ---------- Responses ----------

const SettlementLineSchema = z.looseObject({
  kind: z.enum(ESettlementLineKind),
  label: z.string(),
  detail: z.string(),
  amount: z.number(),
});

const SettlementSalarySchema = z.looseObject({
  month: z.number().int(),
  year: z.number().int(),
  from: z.string(),
  to: z.string(),
  daysInMonth: z.number(),
  payDays: z.number(),
  lopDays: z.number(),
  monthlyGross: z.number(),
  gross: z.number(),
  employeePf: z.number(),
  esic: z.number(),
  net: z.number(),
  laterPaid: z.number().optional(),
});

/** How far the settling is. */
const SettlementWorkSchema = z.looseObject({
  payslip: z.looseObject({
    state: z.enum(ESettlementPayslipState),
    id: uuidField.nullable(),
    status: z.string().nullable(),
  }),
  /** Settled as entries on the expense ledger: leave, notice, salary corrections. */
  entries: z.array(
    SettlementLineSchema.extend({
      /** On the ledger already. */
      isAdded: z.boolean(),
    })
  ),
  /** 0 is settled. */
  expenseBalance: z.number(),
  fuelBalance: z.number(),
  hasRows: z.boolean(),
});

const SettlementCalculationSchema = z.looseObject({
  calculatedAt: z.string(),
  lastWorkingDate: z.string(),
  dailyGross: z.number(),
  salary: SettlementSalarySchema.nullable(),
  leave: z.array(
    z.looseObject({
      leaveCategory: z.string(),
      financialYear: z.string(),
      days: z.number(),
    })
  ),
  expenseDue: z.number(),
  fuelDue: z.number(),
  noticeDaysRecovered: z.number(),
  lines: z.array(SettlementLineSchema),
  netAmount: z.number(),
  unsettledDates: z.array(z.string()),
  /** Settlements cancelled before this was kept have none. */
  work: SettlementWorkSchema.nullish(),
});

const ClearanceCheckSchema = z.looseObject({
  item: z.enum(EClearanceItem),
  label: z.string(),
  open: z.number().int().nonnegative(),
});

const SettlementEventSchema = z.looseObject({
  kind: z.enum(EFinalSettlementEventKind),
  at: z.string(),
  note: z.string().nullable(),
  netAmount: z.number().nullable(),
  actorName: z.string(),
});

/** What the leaving employee sees of their own settlement. */
export const OwnSettlementSchema = z.looseObject({
  status: z.enum(EFinalSettlementStatus),
  /** Leave, notice and salary corrections already on the employee's expenses. */
  entries: z.array(
    SettlementLineSchema.extend({
      addedAt: z.string().nullable(),
      addedBy: z.string().nullable(),
    })
  ),
  assets: z.array(
    z.looseObject({
      id: uuidField,
      name: z.string(),
      assetCode: z.string().nullable(),
    })
  ),
  vehicles: z.array(
    z.looseObject({ id: uuidField, registrationNo: z.string() })
  ),
});

export const FinalSettlementSchema = z.looseObject({
  id: uuidField,
  status: z.enum(EFinalSettlementStatus),
  exitType: z.enum(EExitType),
  exitNote: z.string().nullable(),
  lastWorkingDate: z.string(),
  netAmount: z.number(),
  calculation: SettlementCalculationSchema,
  employee: z.looseObject({
    id: uuidField,
    name: z.string(),
    employeeCode: z.string().nullable(),
    designation: z.string().nullable(),
    dateOfJoining: z.string().nullable(),
    isActive: z.boolean(),
  }),
  resignation: z
    .looseObject({
      id: uuidField,
      submittedOn: z.string(),
      noticeDays: z.number().int(),
      shortNoticeDays: z.number().int(),
      shortNoticeAction: z.enum(EShortNoticeAction).nullable(),
    })
    .nullable(),
  closedOn: z.string().nullable(),
  clearance: z.array(ClearanceCheckSchema),
  isCleared: z.boolean(),
  events: z.array(SettlementEventSchema),
  canSettle: z.boolean(),
  canCancel: z.boolean(),
  hasDocuments: z.boolean(),
});

export const FinalSettlementGetResponseSchema = z.looseObject({
  records: z.array(FinalSettlementSchema),
  totalRecords: z.number().int().nonnegative(),
});

export const SettlementCandidateListSchema = z.array(
  z.looseObject({
    id: uuidField,
    name: z.string(),
    employeeCode: z.string().nullable(),
    lastWorkingDate: z.string(),
    exitType: z.enum(EExitType),
  })
);

/** The open rows behind a settlement, item by item, and the exit month's days. */
export const FinalSettlementDetailsSchema = z.looseObject({
  /** Null once closed or cancelled. */
  openItems: z
    .looseObject({
      [EClearanceItem.ASSETS]: z.array(
        z.looseObject({
          id: uuidField,
          assetCode: z.string().nullable(),
          name: z.string(),
          model: z.string().nullable(),
          serialNumber: z.string().nullable(),
          category: z.string(),
          assetType: z.string(),
          status: z.string(),
          since: z.string().nullable(),
        })
      ),
      [EClearanceItem.VEHICLES]: z.array(
        z.looseObject({
          id: uuidField,
          registrationNo: z.string(),
          brand: z.string(),
          model: z.string(),
          fuelType: z.string().nullable(),
          status: z.string(),
          since: z.string().nullable(),
        })
      ),
      [EClearanceItem.SITES]: z.array(
        z.looseObject({
          id: uuidField,
          name: z.string().nullable(),
          company: z.string().nullable(),
          role: z.string(),
          since: z.string().nullable(),
        })
      ),
      [EClearanceItem.PENDING_LEAVES]: z.array(
        z.looseObject({
          id: uuidField,
          leaveCategory: z.string(),
          fromDate: z.string(),
          toDate: z.string(),
          reason: z.string().nullable(),
        })
      ),
      [EClearanceItem.PENDING_EXPENSES]: z.array(
        z.looseObject({
          id: uuidField,
          date: z.string(),
          category: z.string(),
          description: z.string().nullable(),
          amount: z.number(),
          transactionType: z.string(),
        })
      ),
      [EClearanceItem.PENDING_FUEL]: z.array(
        z.looseObject({
          id: uuidField,
          date: z.string(),
          vehicle: z.string().nullable(),
          liters: z.number().nullable(),
          amount: z.number(),
          transactionType: z.string(),
        })
      ),
      [EClearanceItem.PENDING_ATTENDANCE]: z.array(
        z.looseObject({
          id: uuidField,
          date: z.string(),
          status: z.string(),
        })
      ),
      [EClearanceItem.UNPAID_PAYSLIPS]: z.array(
        z.looseObject({
          id: uuidField,
          month: z.number().int(),
          year: z.number().int(),
          netPayable: z.number(),
          status: z.string(),
        })
      ),
    })
    .nullable(),
  attendance: z.array(
    z.looseObject({
      date: z.string(),
      status: z.string().nullable(),
      state: z.enum(ESettlementDayState),
    })
  ),
});

export const FinalSettlementMessageResponseSchema = z.looseObject({
  message: z.string(),
});

export const SettlementDocumentResponseSchema = z.looseObject({
  url: z.string().min(1),
});

// ---------- Requests ----------

export const FinalSettlementGetRequestSchema = z
  .object({
    status: z.enum(EFinalSettlementStatus).nullable().optional(),
    exitType: z.enum(EExitType).nullable().optional(),
    sortOrder,
    sortField,
    pageSize,
    page,
    search,
  })
  .strict()
  .transform(({ status, exitType, ...rest }) => ({
    ...rest,
    status: status ?? undefined,
    exitType: exitType ?? undefined,
  }));

export const StartFinalSettlementRequestSchema = z
  .object({ userId: uuidField })
  .strict();

export const FinalSettlementNoteRequestSchema = z
  .object({ note: optionalText })
  .strict();

export const SettlementStepRequestSchema = z.object({}).strict();

export const CancelFinalSettlementRequestSchema = z
  .object({ reason: requiredText })
  .strict();

export const SettleLedgerRequestSchema = z
  .object({
    /** The balance on the page, with its sign: the API refuses another one. */
    amount: z.number(),
    paidFromAccountId: uuidField,
    paidOn: requiredText,
    note: optionalText,
  })
  .strict();
