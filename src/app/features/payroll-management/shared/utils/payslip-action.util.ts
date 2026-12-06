import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { IPayslipGetBaseResponseDto } from '@features/payroll-management/types/payroll.dto';
import { EPayslipStatus } from '@features/payroll-management/types/payroll.enum';

/**
 * Why a payslip action cannot be taken on a row (undefined = allowed).
 * Mirrors the backend's status transitions: DRAFT/GENERATED → APPROVED → PAID, cancel any
 * time before PAID, and only DRAFT can be edited. Nobody may edit, approve or pay their own payslip.
 */
type TPayslipBlockReason = (
  row: IPayslipGetBaseResponseDto,
  loggedInUserId: string | null | undefined
) => string | undefined;

const BLOCKED = PAYROLL_MESSAGES.ACTION_BLOCKED;

const isOwnPayslip = (
  row: IPayslipGetBaseResponseDto,
  loggedInUserId: string | null | undefined
): boolean => !!loggedInUserId && row.userId === loggedInUserId;

/** Reason shared by every action once the payslip is final. */
const finalStateReason = (
  row: IPayslipGetBaseResponseDto
): string | undefined => {
  if (row.status === EPayslipStatus.PAID) {
    return BLOCKED.ALREADY_PAID;
  }
  if (row.status === EPayslipStatus.CANCELLED) {
    return BLOCKED.ALREADY_CANCELLED;
  }
  return undefined;
};

export const payslipEditBlockReason: TPayslipBlockReason = (row, me) =>
  finalStateReason(row) ??
  (row.status !== EPayslipStatus.DRAFT ? BLOCKED.EDIT_NOT_DRAFT : undefined) ??
  (isOwnPayslip(row, me) ? BLOCKED.OWN_EDIT : undefined);

export const payslipApproveBlockReason: TPayslipBlockReason = (row, me) =>
  finalStateReason(row) ??
  (row.status === EPayslipStatus.APPROVED
    ? BLOCKED.ALREADY_APPROVED
    : undefined) ??
  (isOwnPayslip(row, me) ? BLOCKED.OWN_APPROVE : undefined);

export const payslipPaidBlockReason: TPayslipBlockReason = (row, me) =>
  finalStateReason(row) ??
  (row.status !== EPayslipStatus.APPROVED
    ? BLOCKED.PAID_NOT_APPROVED
    : undefined) ??
  (isOwnPayslip(row, me) ? BLOCKED.OWN_PAID : undefined);

export const payslipCancelBlockReason: TPayslipBlockReason = row =>
  finalStateReason(row);

/** Regenerate only replaces a cancelled payslip. */
export const payslipRegenerateBlockReason: TPayslipBlockReason = row => {
  if (row.status !== EPayslipStatus.CANCELLED) {
    return BLOCKED.REGENERATE_NOT_CANCELLED;
  }
  return row.hasActivePayroll ? BLOCKED.REGENERATE_ALREADY_ACTIVE : undefined;
};

/** First reason among the selected rows, worded for a bulk action. */
export function payslipBulkBlockReason(
  rows: IPayslipGetBaseResponseDto[],
  reasonOf: TPayslipBlockReason,
  loggedInUserId: string | null | undefined
): string | undefined {
  for (const row of rows) {
    const reason = reasonOf(row, loggedInUserId);
    if (reason) {
      return `${BLOCKED.BULK_PREFIX} ${reason}`;
    }
  }
  return undefined;
}

/** Bank / paid-on date can be corrected only once the payslip is paid. */
export const payslipEditPaymentBlockReason: TPayslipBlockReason = (row, me) =>
  (row.status !== EPayslipStatus.PAID
    ? BLOCKED.EDIT_PAYMENT_NOT_PAID
    : undefined) ??
  (isOwnPayslip(row, me) ? BLOCKED.OWN_EDIT_PAYMENT : undefined);
