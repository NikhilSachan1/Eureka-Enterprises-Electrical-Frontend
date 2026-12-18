import type { IDocWorkspaceContextView } from '@features/site-management/doc-management/shared/types/doc-workspace-context.interface';
import type { IAdvancePaymentLinkedDocView } from '../utils/advance-payment-table-row.util';
import { IAdvancePaymentGetBaseResponseDto } from './advance-payment.dto';
import { EAdvanceClosureType } from './advance-payment.enum';

/** One refund / loss as listed on its advance. */
export type IAdvancePaymentClosure = NonNullable<
  IAdvancePaymentGetBaseResponseDto['closures']
>[number];

export interface IAdvancePayment
  extends Pick<
    IAdvancePaymentGetBaseResponseDto,
    | 'id'
    | 'advanceNumber'
    | 'approvalStatus'
    | 'amount'
    | 'advanceDate'
    | 'settledAmount'
    | 'balanceAmount'
    | 'recoveredAmount'
    | 'refundedAmount'
    | 'lossAmount'
    | 'pendingLossAmount'
    | 'po'
    | 'vendor'
    | 'site'
    | 'company'
  > {
  docWorkspaceContext: IDocWorkspaceContextView;
  poDoc: IAdvancePaymentLinkedDocView;
  fileKeys: string[];
  originalRawData: IAdvancePaymentGetBaseResponseDto;
}

/** Data the list hands the advance details drawer. */
export interface IAdvancePaymentDetailDrawerData {
  advancePayment: IAdvancePaymentGetBaseResponseDto;
}

/** The Close Balance dialog: refund (bank received) or loss; the advance comes from the row. */
export interface ICloseAdvanceBalanceUIFormDto extends Record<string, unknown> {
  closureType: EAdvanceClosureType;
  closureDate: Date;
  amount: number;
  utrNumber: string | null;
  receivedInAccount: string | null;
  proofAttachment: File[];
  remarks: string | null;
}
