import { IExpenseGetBaseResponseDto } from '@features/expense-management/types/expense.dto';
import { EApprovalStatus } from '@shared/types';
import { SETTLEMENT_ENTRY_CATEGORIES } from '../constants/settlement-entry.constants';

/**
 * Normalizes approval status from API/UI (e.g. `Pending` vs `pending`) for comparison.
 */
export function normalizeExpenseApprovalStatus(
  status: string | null | undefined
): string {
  return (status?.toLowerCase() ?? '').trim();
}

/**
 * `true` when the expense is in **pending** approval (e.g. edit allowed).
 */
export function isExpenseApprovalPending(approvalStatus: string): boolean {
  return (
    normalizeExpenseApprovalStatus(approvalStatus) === EApprovalStatus.PENDING
  );
}

/**
 * `true` for a rejected leave, notice or salary entry of a full and final settlement: it is added
 * again from the settlement, never approved again.
 */
export function isRejectedSettlementEntry(
  row: IExpenseGetBaseResponseDto
): boolean {
  return (
    normalizeExpenseApprovalStatus(row.approvalStatus) ===
      EApprovalStatus.REJECTED &&
    SETTLEMENT_ENTRY_CATEGORIES.includes(row.category)
  );
}

/**
 * For table row / bulk **`disableWhen`**: `true` when the action must be disabled because status is **not** pending.
 * Use for Edit, Delete, Approve, Reject when they should only apply while pending.
 */
export function disableExpenseWhenNotPendingApproval(
  row: IExpenseGetBaseResponseDto
): boolean {
  return !isExpenseApprovalPending(row.approvalStatus);
}
