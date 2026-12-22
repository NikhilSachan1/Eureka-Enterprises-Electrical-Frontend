import { APP_CONFIG } from '@core/config';
import { IOptionDropdown } from '@shared/types';
import { transformDateFormat } from '@shared/utility';
import { JOB_APPLICATION_CARD_NOTE_TONE } from '@features/recruitment-shared/constants/job-application-card.constants';
import { toCardStep } from '@features/recruitment-shared/utils/job-application-card.util';
import {
  formatOfferDateTime as formatDateTime,
  formatOfferDay as formatDay,
} from '@features/recruitment-shared/utils/candidate-offer.util';
import { IJobApplicationHistoryStep } from '@features/recruitment-shared/types/recruitment-card.interface';
import {
  EXIT_TYPE_LABELS,
  RESIGNATION_TEXT,
} from '@features/resignation-management/constants/resignation.constants';
import { IOwnEntryItem } from '@features/resignation-management/types/resignation.interface';
import { IMyResignationResponseDto } from '@features/resignation-management/types/resignation.dto';
import { EShortNoticeAction } from '@features/resignation-management/types/resignation.enum';
import { daysLabel } from '@features/resignation-management/utils/resignation.util';
import {
  FINAL_SETTLEMENT_EVENT,
  FINAL_SETTLEMENT_STATUS,
  FINAL_SETTLEMENT_TEXT,
} from '../constants/final-settlement.constants';
import {
  EFinalSettlementAction,
  EFinalSettlementStatus,
  ESettlementLedger,
  ESettlementLineKind,
} from '../types/final-settlement.enum';
import {
  IFinalSettlementDto,
  ISettleLedgerRequestDto,
  ISettlementCandidateDto,
  ISettlementEntryDto,
} from '../types/final-settlement.dto';
import {
  IFinalSettlementRow,
  ISettleLedgerForm,
  ISettlementAmountView,
  TSettlementEntryKind,
} from '../types/final-settlement.interface';

const { BLOCKED, CARD, LIST } = FINAL_SETTLEMENT_TEXT;

const rupees = new Intl.NumberFormat(APP_CONFIG.NUMBER_FORMATS.LOCALE, {
  style: 'currency',
  currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
});

/** "₹12,345.50"; the sign is told in words. */
export const formatAmount = (amount: number): string =>
  rupees.format(Math.abs(amount));

/** The employee owes the company. */
export const isRecovery = (
  settlement: Pick<IFinalSettlementDto, 'netAmount'>
): boolean => settlement.netAmount < 0;

const netInfo = (settlement: IFinalSettlementDto): string =>
  isRecovery(settlement) ? LIST.TO_RECOVER : LIST.TO_PAY;

/** "EE012 · Electrician" */
export const employeeInfo = ({ employee }: IFinalSettlementDto): string =>
  [employee.employeeCode, employee.designation].filter(Boolean).join(' · ');

export const toFinalSettlementRow = (
  record: IFinalSettlementDto
): IFinalSettlementRow => ({
  id: record.id,
  employeeName: record.employee.name,
  employeeInfo: employeeInfo(record),
  exitType: EXIT_TYPE_LABELS[record.exitType],
  lastWorkingDate: record.lastWorkingDate,
  netAmount: formatAmount(record.netAmount),
  netInfo: netInfo(record),
  status: FINAL_SETTLEMENT_STATUS[record.status].label,
  originalRawData: record,
});

const alreadyIn = (status: EFinalSettlementStatus): string =>
  BLOCKED.ALREADY(FINAL_SETTLEMENT_STATUS[status].label);

const draftBlockReason = (
  isAllowed: boolean,
  status: EFinalSettlementStatus
): string | undefined => {
  if (isAllowed) {
    return undefined;
  }
  return status === EFinalSettlementStatus.DRAFT
    ? BLOCKED.OWN
    : alreadyIn(status);
};

/** Why nothing can be done on it now: it is not open, or it is the viewer's own. */
export const settleBlockReason = (
  record: IFinalSettlementDto
): string | undefined => draftBlockReason(record.canSettle, record.status);

export const cancelBlockReason = (
  record: IFinalSettlementDto
): string | undefined =>
  settleBlockReason(record) ??
  (record.canCancel ? undefined : BLOCKED.HAS_ENTRIES);

/** Entries that still have to go on the expense ledger: all, or those of one kind. */
export const entriesToAdd = (
  { calculation }: IFinalSettlementDto,
  kind?: TSettlementEntryKind
): ISettlementEntryDto[] =>
  (calculation.work?.entries ?? []).filter(
    entry => !entry.isAdded && (!kind || entry.kind === kind)
  );

const amountToAdd = (
  settlement: IFinalSettlementDto,
  kind: TSettlementEntryKind
): number =>
  entriesToAdd(settlement, kind).reduce((sum, { amount }) => sum + amount, 0);

export const ledgerBalance = (
  { calculation }: IFinalSettlementDto,
  ledger: ESettlementLedger
): number =>
  (ledger === ESettlementLedger.EXPENSE
    ? calculation.work?.expenseBalance
    : calculation.work?.fuelBalance) ?? 0;

/** What an action is about, with its sign: + to the employee, − from them. */
export const actionAmount = (
  settlement: IFinalSettlementDto,
  action: EFinalSettlementAction
): number => {
  switch (action) {
    case EFinalSettlementAction.PAYSLIP:
      return settlement.calculation.salary?.net ?? 0;
    case EFinalSettlementAction.ADD_LEAVE:
      return amountToAdd(settlement, ESettlementLineKind.LEAVE);
    case EFinalSettlementAction.ADD_NOTICE:
      return amountToAdd(settlement, ESettlementLineKind.NOTICE);
    case EFinalSettlementAction.ADD_SALARY_ADJUSTMENT:
      return amountToAdd(settlement, ESettlementLineKind.SALARY_ADJUSTMENT);
    case EFinalSettlementAction.SETTLE_EXPENSE:
      return ledgerBalance(settlement, ESettlementLedger.EXPENSE);
    case EFinalSettlementAction.SETTLE_FUEL:
      return ledgerBalance(settlement, ESettlementLedger.FUEL);
    default:
      return settlement.netAmount;
  }
};

export const toAmountView = (amount: number): ISettlementAmountView => ({
  amount: formatAmount(amount),
  info: amount < 0 ? LIST.TO_RECOVER : LIST.TO_PAY,
});

/** "5 days, waived"; null when the notice is served. */
export const noticeText = (settlement: IFinalSettlementDto): string | null => {
  const { resignation } = settlement;
  if (!resignation?.shortNoticeDays) {
    return null;
  }
  return `${daysLabel(resignation.shortNoticeDays)}, ${
    resignation.shortNoticeAction === EShortNoticeAction.RECOVER
      ? CARD.NOTICE_RECOVERED
      : CARD.NOTICE_WAIVED
  }`;
};

/** Who did what and when, the latest first. */
export const toSettlementHistory = ({
  events,
  exitNote,
}: IFinalSettlementDto): IJobApplicationHistoryStep[] =>
  events
    .map((event, index): IJobApplicationHistoryStep => {
      const style = FINAL_SETTLEMENT_EVENT[event.kind];
      // The first step of a termination carries its reason.
      const isTermination = index === 0 && !!exitNote;
      return {
        ...toCardStep(
          style,
          formatDateTime(event.at),
          event.actorName,
          style.tone
        ),
        iconBox: JOB_APPLICATION_CARD_NOTE_TONE[style.tone].iconBox,
        noteLabel: isTermination ? CARD.TERMINATION_REASON : null,
        note: event.note,
      };
    })
    .reverse();

const withCode = (name: string, code: string | null): string =>
  code ? `${name} (${code})` : name;

/** "Asha Verma (EE012), last day 10 Jan 2027" */
export const toLeavingOptions = (
  candidates: ISettlementCandidateDto[]
): IOptionDropdown[] =>
  candidates.map(({ id, name, employeeCode, lastWorkingDate }) => ({
    label: `${withCode(name, employeeCode)}, last day ${formatDay(lastWorkingDate)}`,
    value: id,
  }));

const toDay = (date: Date | null): string =>
  date ? transformDateFormat(date) : '';

export const toSettleLedgerRequest = (
  form: ISettleLedgerForm,
  amount: number
): ISettleLedgerRequestDto => ({
  amount,
  paidFromAccountId: form.paidFromAccount ?? '',
  paidOn: toDay(form.paidOn),
  note: form.note,
});

/** What HR put on the leaving employee's expenses, as they read it. */
export const toOwnEntryList = ({
  entries,
}: NonNullable<IMyResignationResponseDto['settlement']>): IOwnEntryItem[] => {
  const { ENTRIES } = RESIGNATION_TEXT.MINE;
  return entries.map((entry, index) => {
    const isReceived = entry.amount > 0;
    return {
      id: `${entry.kind}-${index}`,
      icon: ENTRIES.ICON[entry.kind] ?? '',
      title: entry.label,
      detail: entry.detail,
      amount: formatAmount(entry.amount),
      direction: isReceived ? ENTRIES.RECEIVE : ENTRIES.GIVE_BACK,
      tone: isReceived ? ENTRIES.RECEIVE_TONE : ENTRIES.GIVE_BACK_TONE,
      added:
        entry.addedBy && entry.addedAt
          ? ENTRIES.ADDED(entry.addedBy, formatDateTime(entry.addedAt))
          : null,
    };
  });
};
