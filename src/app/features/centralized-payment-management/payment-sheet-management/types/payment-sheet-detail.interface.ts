import {
  IActivityTimelineEvent,
  IActivityTimelineEventDetail,
  IBankDetailsCellValue,
  IEnhancedTable,
  TActivityTimelineDetailVariant,
  TActivityTimelineTone,
} from '@shared/types';
import { EPaymentOutstandingSourceType } from '@features/centralized-payment-management/shared/config/payment-outstanding-source-section.config';
import {
  IPaymentSheetItemDetailDto,
  IPaymentSheetDetailGetResponseDto,
} from './payment-sheet.dto';
import {
  EPaymentSheetSourceType,
  EPaymentSheetTimelineMode,
} from './payment-sheet.enum';

export type IPaymentSheetItemVerificationView = NonNullable<
  IPaymentSheetItemDetailDto['verifications']
>[number];

export interface IPaymentSheetItemRejectView {
  stage: string | null;
  rejectedByName: string;
  rejectedAt: string;
  reason: string;
}

export interface IPaymentSheetPaymentAdviceView {
  referenceNumber: string;
  pdfKey: string | null;
}

export interface IPaymentSheetDetailItemRow {
  status: string;
  currentStage: string | null;
  itemStatus: string;
  id: string;
  beneficiaryId: string;
  beneficiaryName: string;
  beneficiaryCode: string;
  actualDue: number;
  payableAmount: number;
  remainingAmount: number;
  isAdvancePayment?: boolean;
  /** Dues were cleared elsewhere; Record Payment asks to confirm paying it as an advance. */
  advanceConfirmRequired?: boolean;
  paidAt: string | null;
  utrNumber: string | null;
  paidByUserName: string | null;
  paidFromAccount: IBankDetailsCellValue | null;
  /** Company account the line was paid from (to prefill a payment correction). */
  paidFromAccountId?: string | null;
  paymentAdvice: IPaymentSheetPaymentAdviceView | null;
  bankDetails: IBankDetailsCellValue | null;
  bookPaymentId?: string;
  sourceType?: EPaymentSheetSourceType;
  companyName?: string;
  projectName?: string;
  projectCity?: string;
  projectState?: string;
  /** 'GST release' = the invoice's held GST paid out to the vendor. */
  documentKind?: 'Invoice' | 'Advance' | 'GST release';
  invoiceNumber?: string;
  invoiceDate?: string | null;
  settledAmount?: number | null;
  verifications: IPaymentSheetItemVerificationView[];
  verifiedStages: string[];
  isVerifiedForCurrentStage: boolean;
  rejectDetail: IPaymentSheetItemRejectView | null;
}
/** Record Payment warning on a line whose dues were cleared elsewhere. */
export interface IPaymentSheetAdvanceNotice {
  title: string;
  message: string;
}

export interface IPaymentSheetDetailSourceGroupView {
  sourceType: EPaymentOutstandingSourceType;
  recordCount: number;
  totalCurrentAmount: number;
  table: IEnhancedTable;
}

export interface IPaymentSheetOverviewVerificationView {
  verified: number;
  total: number;
  allVerified: boolean;
  stageLabel: string;
}

export interface IPaymentSheetOverviewView {
  createdAt: string;
  createdByName: string | null;
  beneficiaryCount: number;
  verificationSummary: IPaymentSheetOverviewVerificationView | null;
  totalRequestedAmount: number;
  totalCurrentAmount: number;
  totalPaidAmount: number;
  pendingAmount: number;
  remarks: string | null;
}

export type TPaymentSheetOwnerBannerTone =
  | 'draft'
  | 'hr'
  | 'admin'
  | 'accounts'
  | 'completed'
  | 'rejected';

export interface IPaymentSheetCurrentOwnerBanner {
  prefix: string;
  ownerLabel: string;
  stageHint: string | null;
  tone: TPaymentSheetOwnerBannerTone;
  icon: string;
}

export type TPaymentSheetTimelineTone = TActivityTimelineTone;
export type TPaymentSheetTimelineDetailVariant = TActivityTimelineDetailVariant;
export type IPaymentSheetTimelineEventDetail = IActivityTimelineEventDetail;
export type IPaymentSheetTimelineEventView = IActivityTimelineEvent;

export type TPaymentSheetStageLogView = NonNullable<
  IPaymentSheetDetailGetResponseDto['stageLogs']
>[number];

export type TPaymentSheetHistoryEntryView = NonNullable<
  IPaymentSheetDetailGetResponseDto['history']
>[number] & {
  remarks?: string | null;
};

export interface IPaymentSheetTimelineDrawerContext {
  sheetNumber: string;
  contextSubtitle: string;
}

export interface IPaymentSheetTimelineDrawerDataWorkflow
  extends IPaymentSheetTimelineDrawerContext {
  mode: EPaymentSheetTimelineMode.WORKFLOW;
  paymentSheetId: string;
  stageLogs?: TPaymentSheetStageLogView[];
}

export interface IPaymentSheetTimelineDrawerDataItemHistory
  extends IPaymentSheetTimelineDrawerContext {
  mode: EPaymentSheetTimelineMode.ITEM_HISTORY;
  itemId: string;
  history: TPaymentSheetHistoryEntryView[];
  paidFromAccount?: IBankDetailsCellValue | null;
  paymentAdvice?: IPaymentSheetPaymentAdviceView | null;
  utrNumber?: string | null;
  /** Date the payment was made (picked on the form), shown on the "Payment recorded" entry. */
  paidAt?: string | null;
}

export type IPaymentSheetTimelineDrawerData =
  | IPaymentSheetTimelineDrawerDataWorkflow
  | IPaymentSheetTimelineDrawerDataItemHistory;
