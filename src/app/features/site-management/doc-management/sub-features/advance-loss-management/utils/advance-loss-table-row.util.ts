import type { IDocWorkspaceContextView } from '@features/site-management/doc-management/shared/types/doc-workspace-context.interface';
import { DocReferenceHierarchy } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { EDataType } from '@shared/types';
import { ADVANCE_LOSS_ROW_ACTION_DISABLE_REASON } from '../constants';
import { IAdvanceLossGetBaseResponseDto } from '../types/advance-loss.dto';
import { IAdvanceLoss } from '../types/advance-loss.interface';
import { formatDocParty } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';

const statusOf = (row: IAdvanceLossGetBaseResponseDto): string =>
  (row.approvalStatus ?? '').trim().toUpperCase();

function workspaceContextOf(
  row: IAdvanceLossGetBaseResponseDto
): IDocWorkspaceContextView {
  return {
    companyName: row.company?.name ?? '',
    partyName: formatDocParty(row.vendor ?? row.contractor) ?? '',
    projectName: row.site?.name ?? '',
    siteLocationSubtitle: [row.site?.city, row.site?.state]
      .filter((part): part is string => Boolean(part?.trim()))
      .join(', '),
  };
}

export function mapAdvanceLossRow(
  row: IAdvanceLossGetBaseResponseDto
): IAdvanceLoss {
  // Contractor side: advance we kept, money in. Vendor side: money gone.
  const isRetained = row.partyType === EDocContext.SALES;
  return {
    id: row.id,
    docWorkspaceContext: workspaceContextOf(row),
    documentReferenceHierarchy: DocReferenceHierarchy.forAdvanceLossRow({
      poNumber: row.po?.poNumber,
      advanceNumber: row.advance?.advanceNumber,
    }),
    lossDate: row.lossDate ?? null,
    reason: row.remarks ?? '',
    amountSegments: [
      {
        dataType: EDataType.CURRENCY,
        label: isRetained ? 'Retained' : 'Loss',
        tone: isRetained ? EDocAmountTone.PAID : EDocAmountTone.DEDUCTION,
        value: Number(row.amount),
      },
    ],
    fileKeys: row.fileKey ? [row.fileKey] : [],
    approvalStatus: row.approvalStatus,
    originalRawData: row,
  };
}

export function shouldDisableAdvanceLossApprove(
  row: IAdvanceLossGetBaseResponseDto
): boolean {
  return statusOf(row) !== 'PENDING';
}

export function advanceLossApproveDisableReason(
  row: IAdvanceLossGetBaseResponseDto
): string {
  return shouldDisableAdvanceLossApprove(row)
    ? ADVANCE_LOSS_ROW_ACTION_DISABLE_REASON.approveOnlyWhilePending
    : '';
}

/** Pending: reject. Approved: reverse (the balance opens again). Rejected: nothing left. */
export function shouldDisableAdvanceLossReject(
  row: IAdvanceLossGetBaseResponseDto
): boolean {
  return statusOf(row) === 'REJECTED';
}

export function advanceLossRejectDisableReason(
  row: IAdvanceLossGetBaseResponseDto
): string {
  return shouldDisableAdvanceLossReject(row)
    ? ADVANCE_LOSS_ROW_ACTION_DISABLE_REASON.alreadyRejected
    : '';
}

export function shouldDisableAdvanceLossDelete(
  row: IAdvanceLossGetBaseResponseDto
): boolean {
  return statusOf(row) === 'APPROVED';
}

export function advanceLossDeleteDisableReason(
  row: IAdvanceLossGetBaseResponseDto
): string {
  return shouldDisableAdvanceLossDelete(row)
    ? ADVANCE_LOSS_ROW_ACTION_DISABLE_REASON.deleteApproved
    : '';
}
