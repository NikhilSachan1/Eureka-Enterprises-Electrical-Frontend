import type { IDocWorkspaceContextView } from '@features/site-management/doc-management/shared/types/doc-workspace-context.interface';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';

import { IPoGetBaseResponseDto } from './po.dto';

export interface IPo
  extends Pick<
    IPoGetBaseResponseDto,
    | 'id'
    | 'poNumber'
    | 'poDate'
    | 'taxableAmount'
    | 'gstPercentage'
    | 'gstAmount'
    | 'totalAmount'
    | 'fileKey'
    | 'approvalStatus'
    | 'isLocked'
    | 'unlockRequestedAt'
    | 'unlockRequestedByUser'
    | 'unlockReason'
    | 'invoicedTotal'
    | 'bookedTotal'
    | 'paidTotal'
    | 'advancePaidTotal'
    | 'lastInvoiceAt'
    | 'lastPaymentAt'
    | 'contractor'
    | 'items'
    | 'gstType'
    | 'isSystemGenerated'
  > {
  docWorkspaceContext: IDocWorkspaceContextView;
  fileKeys: string[];
  poTypeLabel: string;
  originalRawData: IPoGetBaseResponseDto;
}

/** DRAWER_DATA of Add PO when another form's PO dropdown opened it ("Add PO" footer). */
export interface IAddPoDrawerData {
  fromDropdown: true;
  docContext: EDocContext;
  projectName?: string;
  /** The form that opened the drawer reloads its POs and picks this one. */
  onPoCreated?: (poNumber: string) => void;
}
