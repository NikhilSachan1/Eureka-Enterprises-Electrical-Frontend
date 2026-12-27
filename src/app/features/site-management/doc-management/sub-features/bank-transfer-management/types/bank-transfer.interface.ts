import type { IDocWorkspaceContextView } from '@features/site-management/doc-management/shared/types/doc-workspace-context.interface';
import type { IDocReferenceHierarchyNode } from '@features/site-management/doc-management/shared/types/doc-reference.interface';

import { IBankTransferGetBaseResponseDto } from './bank-transfer.dto';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';

export interface IBankTransfer
  extends Pick<
    IBankTransferGetBaseResponseDto,
    'id' | 'transferDate' | 'utrNumber' | 'transferAmount' | 'remarks'
  > {
  /** Invoice payment / Advance payment / Advance refund / GST release / GST receipt. */
  paymentTypeLabel: string;
  docWorkspaceContext: IDocWorkspaceContextView;
  documentReferenceHierarchy: IDocReferenceHierarchyNode | null;
  transferProofAttachmentKeys: string[];
  paymentAdviceReferenceNumber: string | null;
  paymentAdvicePdfKeys: string[];
  originalRawData: IBankTransferGetBaseResponseDto;
}

/** Data carried on a Book Payment option in the Add Bank Transfer form. */
export interface IBookPaymentOptionData {
  paymentTotalAmount: number;
  /** paymentTotalAmount − paymentHoldAmount: what the transfer must equal. */
  expectedTransferAmount?: number;
}

/** What the direction helpers read off a bank transfer. */
export interface IBankTransferDirectionSource {
  partyType: EDocContext;
  direction?: string | null;
  /** Set on advance refunds (both sides) and contractor advance receipts. */
  advancePaymentId?: string | null;
}
