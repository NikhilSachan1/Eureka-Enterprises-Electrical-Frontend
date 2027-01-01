import { isoDateTimeField, uuidField } from '@shared/schemas';
import { UserSchema } from '@shared/schemas/user.schema';
import * as z from 'zod';
import { EPaymentSheetSourceType } from '../types/payment-sheet.enum';

export const PaymentSheetDetailGetRequestSchema = z
  .object({
    paymentSheetId: uuidField,
  })
  .strict()
  .transform(data => ({
    id: data.paymentSheetId,
  }));

const PaymentSheetBankSnapshotSchema = z
  .looseObject({
    accountHolderName: z.string().nullable(),
    bankName: z.string().nullable(),
    accountNumber: z.string().nullable(),
    ifscCode: z.string().nullable(),
  })
  .nullable();

const PaymentSheetPaidFromAccountSchema = z
  .looseObject({
    accountHolderName: z.string(),
    bankName: z.string(),
    accountNumber: z.string(),
    ifscCode: z.string(),
    branchName: z.string(),
  })
  .nullable();

const PaymentSheetVendorSnapshotSchema = z
  .looseObject({
    id: uuidField.optional(),
    name: z.string(),
    email: z.string().optional(),
    contactNumber: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
  })
  .nullable();

const PaymentSheetBookPaymentAllocationInvoiceSchema = z.looseObject({
  invoiceId: uuidField,
  invoiceNumber: z.string(),
  invoiceDate: isoDateTimeField,
  actualDueAmount: z.coerce.number(),
  payableAmount: z.coerce.number(),
  remainingAmount: z.coerce.number(),
  companyName: z.string(),
  projectName: z.string(),
  city: z.string().optional(),
  state: z.string().optional(),
});

const PaymentSheetBookPaymentAllocationAdvanceSchema = z.looseObject({
  advancePaymentId: uuidField,
  advanceNumber: z.string(),
  advanceDate: isoDateTimeField,
  advanceAmount: z.coerce.number(),
  settledAmount: z.coerce.number(),
  payableAmount: z.coerce.number(),
  poId: uuidField,
  poNumber: z.string(),
  companyName: z.string(),
  projectName: z.string(),
  city: z.string().optional(),
  state: z.string().optional(),
});

const PaymentSheetPaymentAdviceSchema = z
  .looseObject({
    referenceNumber: z.string(),
    pdfKey: z.string().nullable(),
  })
  .nullable();

const PaymentSheetBookPaymentAllocationSchema = z.looseObject({
  id: uuidField,
  itemId: uuidField.optional(),
  bookPaymentId: uuidField,
  allocatedAmount: z.coerce.number(),
  bankTransferId: uuidField.nullable().optional(),
  /** Book payment source: INVOICE | ADVANCE | GST_RELEASE. */
  sourceType: z.string().nullable().optional(),
  utrNumber: z.string().nullable().optional(),
  invoice: PaymentSheetBookPaymentAllocationInvoiceSchema.nullable(),
  advance: PaymentSheetBookPaymentAllocationAdvanceSchema.nullable().optional(),
  paymentAdvice: PaymentSheetPaymentAdviceSchema,
});

const PaymentSheetItemVerificationSchema = z.looseObject({
  stage: z.string(),
  verifiedBy: uuidField,
  verifiedByName: z.string(),
  verifiedAt: isoDateTimeField,
});

const PaymentSheetItemRejectDetailSchema = z
  .looseObject({
    stage: z.string(),
    rejectedBy: UserSchema,
    rejectedAt: isoDateTimeField,
    reason: z.string(),
  })
  .nullable();

const PaymentSheetVerificationSummarySchema = z.looseObject({
  stage: z.string(),
  verified: z.coerce.number(),
  total: z.coerce.number(),
  allVerified: z.boolean(),
});

const PaymentSheetStageLogSchema = z.looseObject({
  id: uuidField,
  fromStage: z.string().nullable(),
  toStage: z.string().nullable(),
  action: z.string(),
  actedBy: uuidField.optional(),
  actedRole: z.string().nullable(),
  remarks: z.string().nullable(),
  createdAt: isoDateTimeField,
  createdByUser: UserSchema.nullable().optional(),
});

const PaymentSheetHistorySchema = z.looseObject({
  id: uuidField,
  itemId: uuidField,
  stage: z.string(),
  action: z.string(),
  previousAmount: z.coerce.number().nullable(),
  newAmount: z.coerce.number().nullable(),
  reason: z.string().nullable(),
  utrNumber: z.string().nullable().optional(),
  createdAt: isoDateTimeField,
  createdByUser: UserSchema.nullable().optional(),
});

export const PaymentSheetItemDetailSchema = z.looseObject({
  id: uuidField,
  beneficiaryType: z.string(),
  userId: uuidField.nullable(),
  vendorId: uuidField.nullable(),
  rechargeId: uuidField.nullable().optional(),
  sourceType: z.enum(EPaymentSheetSourceType),
  isAdvance: z.boolean().optional(),
  /** Dues were cleared elsewhere, so paying this line needs an "as advance" confirmation. */
  advanceConfirmRequired: z.boolean().optional(),
  pendingSnapshot: z.coerce.number(),
  requestedAmount: z.coerce.number().optional(),
  currentAmount: z.coerce.number(),
  bankSnapshot: PaymentSheetBankSnapshotSchema,
  itemStatus: z.string(),
  paidAt: isoDateTimeField.nullable(),
  utrNumber: z.string().nullable(),
  paidByUser: UserSchema.nullable().optional(),
  paidFromAccountId: uuidField.nullable(),
  paidFromAccount: PaymentSheetPaidFromAccountSchema,
  bookPaymentAllocations: z
    .array(PaymentSheetBookPaymentAllocationSchema)
    .nullable(),
  actualDueAmount: z.coerce.number(),
  payableAmount: z.coerce.number(),
  remainingAmount: z.coerce.number(),
  user: UserSchema.nullable(),
  vendor: PaymentSheetVendorSnapshotSchema,
  verifications: z.array(PaymentSheetItemVerificationSchema),
  verifiedStages: z.array(z.string()),
  isVerifiedForCurrentStage: z.boolean(),
  rejectReason: z.string().nullable().optional(),
  rejectedAt: isoDateTimeField.nullable().optional(),
  rejectStage: z.string().nullable().optional(),
  rejectDetail: PaymentSheetItemRejectDetailSchema.optional(),
});

export const PaymentSheetDetailGetResponseSchema = z.looseObject({
  id: uuidField,
  sheetNumber: z.string(),
  title: z.string().nullable(),
  remarks: z.string().nullable(),
  status: z.string(),
  currentStage: z.string().nullable(),
  totalRequestedAmount: z.coerce.number(),
  totalCurrentAmount: z.coerce.number(),
  totalPaidAmount: z.coerce.number(),
  createdAt: isoDateTimeField,
  createdByUser: UserSchema.nullable().optional(),
  items: z.array(PaymentSheetItemDetailSchema),
  verificationSummary: PaymentSheetVerificationSummarySchema.nullable(),
  stageLogs: z.array(PaymentSheetStageLogSchema).optional(),
  history: z.array(PaymentSheetHistorySchema).optional(),
});
