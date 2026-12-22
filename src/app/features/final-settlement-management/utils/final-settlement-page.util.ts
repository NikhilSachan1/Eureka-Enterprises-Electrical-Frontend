import {
  EButtonActionType,
  EButtonSeverity,
  IOptionDropdown,
} from '@shared/types';
import { ICONS } from '@shared/constants';
import {
  getMappedValueFromArrayOfObjects,
  transformDateFormat,
} from '@shared/utility';
import { EJobApplicationStageTone } from '@features/recruitment-shared/types/recruitment-card.enum';
import { formatOfferDay as formatDay } from '@features/recruitment-shared/utils/candidate-offer.util';
import { toInitials } from '@features/recruitment-shared/utils/recruitment-format.util';
import { EExpenseTransactionType } from '@features/expense-management/types/expense.enum';
import { formatLeaveLabel } from '@features/leave-management/utils/leave.util';
import { EXIT_TYPE_LABELS } from '@features/resignation-management/constants/resignation.constants';
import { daysLabel } from '@features/resignation-management/utils/resignation.util';
import {
  FINAL_SETTLEMENT_STATUS,
  FINAL_SETTLEMENT_TEXT,
  SETTLEMENT_ENTRY_ACTION,
} from '../constants/final-settlement.constants';
import {
  SETTLEMENT_DAY_STATE,
  SETTLEMENT_ITEM_LINK,
  SETTLEMENT_ITEM_STATUS as ITEM_STATUS,
  SETTLEMENT_ITEM_TEXT,
  SETTLEMENT_MONEY_SIDE as MONEY_SIDE,
  SETTLEMENT_NO_STEP,
  SETTLEMENT_PAGE_TEXT,
  SETTLEMENT_PAYSLIP_STATE,
  SETTLEMENT_STEP,
  SETTLEMENT_STEP_LEDGER,
  SETTLEMENT_STEP_PAGE,
  SETTLEMENT_STEP_STATUS,
  SETTLEMENT_STEPS,
} from '../constants/final-settlement-page.constants';
import {
  IFinalSettlementDetailsDto,
  IFinalSettlementDto,
  ISettlementOpenItemsDto,
} from '../types/final-settlement.dto';
import {
  EClearanceItem,
  EFinalSettlementAction,
  EFinalSettlementStatus,
  ESettlementDayState,
  ESettlementLedger,
  ESettlementLineKind,
  ESettlementPayslipState,
  ESettlementStep,
} from '../types/final-settlement.enum';
import {
  ISettlementFact,
  ISettlementHeroView,
  ISettlementItemView,
  ISettlementLabels,
  ISettlementLink,
  ISettlementMoneyView,
  ISettlementTile,
  ISettlementOpenDay,
  ISettlementPageView,
  ISettlementSectionView,
  ISettlementStepStatus,
  ISettlementStepView,
  TSettlementEntryKind,
} from '../types/final-settlement.interface';
import { toSettlementActionButton } from '../config/button/final-settlement-button.config';
import {
  employeeInfo,
  entriesToAdd,
  formatAmount,
  ledgerBalance,
  noticeText,
  settleBlockReason,
} from './final-settlement.util';

const { BLOCKED, ENTRIES, LEDGER, MONEY, MONTH_SALARY } = SETTLEMENT_PAGE_TEXT;
const STATUS = SETTLEMENT_STEP_STATUS;
const MONEY_STEPS = [
  ESettlementStep.SALARY,
  ESettlementStep.LEAVE,
  ESettlementStep.NOTICE,
  ESettlementStep.EXPENSE,
  ESettlementStep.FUEL,
];

const fact = (
  label: string,
  value: string | null | undefined
): ISettlementFact => ({
  label,
  value: value?.trim() ? value : SETTLEMENT_PAGE_TEXT.NOT_RECORDED,
});

/** The configured name of a stored value; its words when it is not configured. */
const nameOf = (options: IOptionDropdown[], value: string): string => {
  const name = getMappedValueFromArrayOfObjects(options, value);
  return name === value ? formatLeaveLabel(value) : name;
};

const dayOrNull = (day: string | null): string | null =>
  day ? formatDay(day) : null;

/** "16 Dec 2026", or "16 Dec 2026 – 18 Dec 2026" */
const dayRange = (from: string, to: string): string =>
  from === to ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`;

const joinSentences = (...parts: (string | null)[]): string =>
  parts.filter(Boolean).join(' ');

/** A credit lowers what the employee is claiming. */
const signedAmount = ({
  amount,
  transactionType,
}: {
  amount: number;
  transactionType: string;
}): number =>
  transactionType === EExpenseTransactionType.CREDIT ? -amount : amount;

const sum = (amounts: number[]): number =>
  Math.round(amounts.reduce((total, amount) => total + amount, 0) * 100) / 100;

/** "January 2027" */
const monthLabel = (year: number, month: number): string =>
  transformDateFormat(new Date(year, month - 1, 1), 'MMMM yyyy');

export const todayKey = (): string => transformDateFormat(new Date());

const isDraft = ({ status }: IFinalSettlementDto): boolean =>
  status === EFinalSettlementStatus.DRAFT;

const isStillWorking = (
  settlement: IFinalSettlementDto,
  today: string
): boolean => isDraft(settlement) && settlement.lastWorkingDate > today;

const payslipState = ({
  calculation,
}: IFinalSettlementDto): ESettlementPayslipState =>
  calculation.work?.payslip.state ?? ESettlementPayslipState.NOT_MADE;

/** Why no amount can be settled now; undefined when it can. */
const settlingBlockReason = (
  settlement: IFinalSettlementDto,
  today: string
): string | undefined =>
  settleBlockReason(settlement) ??
  (isStillWorking(settlement, today)
    ? BLOCKED.STILL_WORKING(formatDay(settlement.lastWorkingDate))
    : undefined);

// ==================== Open items ====================

/**
 * Only the days that are not final: of the exit month (waiting, or over and not marked), and those
 * waiting in the month before.
 */
const toOpenDays = (
  { openItems, attendance }: IFinalSettlementDetailsDto,
  exitMonth: string
): ISettlementOpenDay[] => {
  const earlier = new Map(
    (openItems?.PENDING_ATTENDANCE ?? [])
      .filter(({ date }) => !date.startsWith(exitMonth))
      .map(({ date, status }): [string, ISettlementOpenDay] => [
        date,
        { date, status, state: ESettlementDayState.PENDING },
      ])
  );
  return [
    ...earlier.values(),
    ...attendance.flatMap(({ date, status, state }): ISettlementOpenDay[] =>
      state === ESettlementDayState.PENDING ||
      state === ESettlementDayState.MISSING
        ? [{ date, status, state }]
        : []
    ),
  ];
};

const itemViews = (
  items: ISettlementOpenItemsDto,
  openDays: ISettlementOpenDay[],
  labels: ISettlementLabels
): Record<EClearanceItem, ISettlementItemView[]> => ({
  [EClearanceItem.ASSETS]: items.ASSETS.map(({ id, name, assetCode }) => ({
    id,
    title: name,
    subtitle: assetCode ?? '',
  })),
  [EClearanceItem.VEHICLES]: items.VEHICLES.map(vehicle => ({
    id: vehicle.id,
    title: vehicle.registrationNo,
    subtitle: `${vehicle.brand} ${vehicle.model}`,
  })),
  [EClearanceItem.SITES]: items.SITES.map(({ id, name, company }) => ({
    id,
    title: name ?? SETTLEMENT_PAGE_TEXT.NOT_RECORDED,
    subtitle: company ?? '',
  })),
  [EClearanceItem.PENDING_LEAVES]: items.PENDING_LEAVES.map(leave => ({
    id: leave.id,
    title: SETTLEMENT_PAGE_TEXT.LEAVE_REQUEST(
      formatLeaveLabel(leave.leaveCategory)
    ),
    subtitle: dayRange(leave.fromDate, leave.toDate),
    status: ITEM_STATUS.PENDING,
  })),
  [EClearanceItem.PENDING_EXPENSES]: items.PENDING_EXPENSES.map(expense => ({
    id: expense.id,
    title: nameOf(labels.expenseCategories, expense.category),
    subtitle: formatDay(expense.date),
    status: ITEM_STATUS.PENDING,
    value: signedAmount(expense),
  })),
  [EClearanceItem.PENDING_FUEL]: items.PENDING_FUEL.map(fuel => ({
    id: fuel.id,
    title: fuel.vehicle ?? SETTLEMENT_PAGE_TEXT.NO_VEHICLE,
    subtitle: formatDay(fuel.date),
    status: ITEM_STATUS.PENDING,
    value: signedAmount(fuel),
  })),
  [EClearanceItem.PENDING_ATTENDANCE]: openDays.map(({ date, state }) => ({
    id: date,
    title: formatDay(date),
    subtitle: transformDateFormat(date, 'EEEE'),
    status: SETTLEMENT_DAY_STATE[state],
  })),
  [EClearanceItem.UNPAID_PAYSLIPS]: items.UNPAID_PAYSLIPS.map(payslip => ({
    id: payslip.id,
    title: MONTH_SALARY.TITLE(monthLabel(payslip.year, payslip.month)),
    subtitle: MONTH_SALARY.NOT_PAID,
    status: ITEM_STATUS.PAYSLIP(nameOf(labels.payrollStatuses, payslip.status)),
    value: payslip.netPayable,
  })),
});

/** The page where HR handles a step, filtered on the employee. */
const toLink = (step: ESettlementStep, employeeId: string): ISettlementLink => {
  const { label, segments, filterKey, permission } =
    SETTLEMENT_ITEM_LINK[SETTLEMENT_STEP_PAGE[step]];
  return {
    button: {
      id: EButtonActionType.VIEW,
      label,
      icon: ICONS.COMMON.EXTERNAL_LINK,
      severity: EButtonSeverity.INFO,
    },
    segments,
    queryParams: filterKey ? { [filterKey]: employeeId } : {},
    permission,
  };
};

const openStatus = (open: number): ISettlementStepStatus =>
  open ? STATUS.OPEN(open) : STATUS.DONE;

// ==================== Figures ====================

/** Why there is no notice to deduct: served, or waived. */
const entryEmptyText = (
  settlement: IFinalSettlementDto,
  kind: TSettlementEntryKind
): string => {
  const notice =
    kind === ESettlementLineKind.NOTICE ? noticeText(settlement) : null;
  return joinSentences(
    notice && ENTRIES.NOTICE_NOT_SERVED(notice),
    ENTRIES.EMPTY[kind]
  );
};

const entryRows = (
  { calculation }: IFinalSettlementDto,
  ...kinds: TSettlementEntryKind[]
): ISettlementItemView[] =>
  (calculation.work?.entries ?? []).flatMap((entry, index) =>
    kinds.some(kind => kind === entry.kind)
      ? [
          {
            id: `${entry.kind}-${index}`,
            title: entry.label,
            subtitle: entry.detail,
            status: entry.isAdded ? ITEM_STATUS.ADDED : ITEM_STATUS.TO_ADD,
            value: entry.amount,
          },
        ]
      : []
  );

/** The leave, the notice or a salary correction, on the expense ledger or still to be added. */
const entriesSection = (
  settlement: IFinalSettlementDto,
  kind: TSettlementEntryKind,
  reason: string | undefined
): ISettlementSectionView => {
  const items = entryRows(settlement, kind);
  const isOpen = entriesToAdd(settlement, kind).length > 0;
  return {
    hint: isOpen ? (reason ?? '') : '',
    items,
    emptyText: entryEmptyText(settlement, kind),
    action:
      isDraft(settlement) && items.length
        ? toSettlementActionButton(
            SETTLEMENT_ENTRY_ACTION[kind],
            reason ?? (isOpen ? undefined : BLOCKED.ALL_ADDED)
          )
        : undefined,
  };
};

/** What is on a ledger and still goes on it, and the payment that brings it to 0. */
const ledgerSection = (
  settlement: IFinalSettlementDto,
  ledger: ESettlementLedger,
  reason: string | undefined,
  waiting: number[]
): ISettlementSectionView => {
  const isExpense = ledger === ESettlementLedger.EXPENSE;
  const balance = ledgerBalance(settlement, ledger);
  const pending = sum(waiting);
  const { TOTAL, EMPTY } = LEDGER[ledger];
  return {
    hint:
      isDraft(settlement) && (balance !== 0 || waiting.length > 0)
        ? (reason ?? '')
        : '',
    // One total: the balance the ledger shows, and what is still waiting for approval.
    // Once settled, the balance before it says nothing any more.
    items:
      balance || waiting.length
        ? [
            {
              id: ledger,
              title: TOTAL,
              subtitle: waiting.length
                ? MONEY.WAITING(formatAmount(pending))
                : '',
              status: waiting.length ? ITEM_STATUS.PENDING : undefined,
              value: sum([balance, pending]),
            },
          ]
        : [],
    emptyText: EMPTY,
    action:
      isDraft(settlement) && balance
        ? toSettlementActionButton(
            isExpense
              ? EFinalSettlementAction.SETTLE_EXPENSE
              : EFinalSettlementAction.SETTLE_FUEL,
            reason
          )
        : undefined,
  };
};

/** The salary of the exit month, and how far its payslip is. */
const salarySection = (
  settlement: IFinalSettlementDto,
  reason: string | undefined
): ISettlementSectionView => {
  const { salary } = settlement.calculation;
  const state = isDraft(settlement) ? payslipState(settlement) : null;
  const isWrong = state === ESettlementPayslipState.WRONG_DAYS;
  const isToMake = isWrong || state === ESettlementPayslipState.NOT_MADE;
  return {
    hint:
      isToMake && reason
        ? reason
        : state
          ? SETTLEMENT_PAYSLIP_STATE[state]
          : '',
    items: salary
      ? [
          {
            id: `${salary.year}-${salary.month}`,
            title: MONTH_SALARY.TITLE(monthLabel(salary.year, salary.month)),
            subtitle: MONTH_SALARY.PAY_DAYS(salary.payDays, salary.daysInMonth),
            value: salary.net,
          },
        ]
      : [],
    emptyText: MONTH_SALARY.EMPTY,
    action: isToMake
      ? toSettlementActionButton(
          EFinalSettlementAction.PAYSLIP,
          reason ?? (isWrong ? BLOCKED.PAYSLIP_MADE : undefined)
        )
      : undefined,
  };
};

// ==================== Pay and receive ====================

const toTile = ({
  id,
  title,
  subtitle,
  status,
  value = 0,
}: ISettlementItemView): ISettlementTile => {
  const side = value ? (value > 0 ? MONEY_SIDE.PAY : MONEY_SIDE.RECEIVE) : null;
  return {
    id,
    title,
    info: subtitle,
    status,
    amount: formatAmount(value),
    direction: side?.title ?? MONEY.NOTHING_DUE,
    tone: side?.tone ?? MONEY.NOTHING_TONE,
    icon: side?.icon ?? null,
  };
};

/** Once a ledger is settled, says so; until then its balance tile says what is left. */
const ledgerTotal = (
  settlement: IFinalSettlementDto,
  ledger: ESettlementLedger
): ISettlementMoneyView['total'] =>
  ledgerBalance(settlement, ledger)
    ? null
    : { label: MONEY.SETTLED, amount: null, note: null };

/** The amounts of a step as tiles, and for a ledger what is left to settle. */
const toMoney = (
  items: ISettlementItemView[],
  total: ISettlementMoneyView['total']
): ISettlementMoneyView | null =>
  items.some(({ value }) => value !== undefined) || total
    ? { tiles: items.map(toTile), total }
    : null;

// ==================== The page ====================

/** What is missing, or that nothing is. */
const stepSummary = (
  stepHint: string,
  all: ISettlementSectionView[],
  filled: ISettlementSectionView[]
): string =>
  filled.length
    ? (all.find(({ hint }) => hint)?.hint ?? stepHint)
    : joinSentences(...all.map(({ emptyText }) => emptyText));

export const toSettlementPage = (
  settlement: IFinalSettlementDto,
  details: IFinalSettlementDetailsDto,
  labels: ISettlementLabels,
  today: string
): ISettlementPageView => {
  const { openItems, attendance } = details;
  const { status, employee, lastWorkingDate } = settlement;
  const isCancelled = status === EFinalSettlementStatus.CANCELLED;
  const views = openItems
    ? itemViews(
        openItems,
        toOpenDays(details, lastWorkingDate.slice(0, 7)),
        labels
      )
    : null;
  const itemsOf = (item: EClearanceItem): ISettlementItemView[] =>
    views?.[item] ?? [];

  const section = (item: EClearanceItem): ISettlementSectionView => {
    const { hint, empty } = SETTLEMENT_ITEM_TEXT[item];
    const items = itemsOf(item);
    return {
      hint: items.length ? hint : '',
      items,
      emptyText: isCancelled ? SETTLEMENT_PAGE_TEXT.CLOSED : empty,
    };
  };

  const daysToCome = attendance.filter(
    ({ state }) => state === ESettlementDayState.UPCOMING
  ).length;
  const isWorking = isStillWorking(settlement, today);

  const countOf = (item: EClearanceItem): number => itemsOf(item).length;
  const toAdd = entriesToAdd(settlement);
  const blocked = settlingBlockReason(settlement, today);
  const undecided = [
    ...(countOf(EClearanceItem.PENDING_ATTENDANCE)
      ? [ESettlementStep.ATTENDANCE]
      : []),
    ...(countOf(EClearanceItem.PENDING_LEAVES)
      ? [ESettlementStep.LEAVE_APPROVAL]
      : []),
  ].map(step => SETTLEMENT_STEP[step].label);
  const attendanceReason =
    blocked ??
    (undecided.length ? BLOCKED.FIRST(undecided.join(' and ')) : undefined);
  const ledgerReason = (item: EClearanceItem): string | undefined =>
    blocked ?? (countOf(item) ? BLOCKED.PENDING : undefined);
  const waitingOf = (
    item: EClearanceItem.PENDING_EXPENSES | EClearanceItem.PENDING_FUEL
  ): number[] => (openItems?.[item] ?? []).map(signedAmount);

  const sections: Record<ESettlementStep, ISettlementSectionView[]> = {
    [ESettlementStep.ASSETS]: [section(EClearanceItem.ASSETS)],
    [ESettlementStep.VEHICLES]: [section(EClearanceItem.VEHICLES)],
    [ESettlementStep.SITES]: [section(EClearanceItem.SITES)],
    [ESettlementStep.ATTENDANCE]: [section(EClearanceItem.PENDING_ATTENDANCE)],
    [ESettlementStep.LEAVE_APPROVAL]: [section(EClearanceItem.PENDING_LEAVES)],
    [ESettlementStep.SALARY]: [
      section(EClearanceItem.UNPAID_PAYSLIPS),
      salarySection(settlement, attendanceReason),
    ],
    [ESettlementStep.LEAVE]: [
      entriesSection(settlement, ESettlementLineKind.LEAVE, attendanceReason),
    ],
    [ESettlementStep.NOTICE]: [
      entriesSection(settlement, ESettlementLineKind.NOTICE, attendanceReason),
    ],
    [ESettlementStep.EXPENSE]: [
      // Before the ledger: it has to be on it to settle the ledger.
      entriesSection(
        settlement,
        ESettlementLineKind.SALARY_ADJUSTMENT,
        attendanceReason
      ),
      ledgerSection(
        settlement,
        ESettlementLedger.EXPENSE,
        ledgerReason(EClearanceItem.PENDING_EXPENSES) ??
          (toAdd.length
            ? BLOCKED.ENTRIES(toAdd.map(({ label }) => label).join(', '))
            : undefined),
        waitingOf(EClearanceItem.PENDING_EXPENSES)
      ),
    ],
    [ESettlementStep.FUEL]: [
      ledgerSection(
        settlement,
        ESettlementLedger.FUEL,
        ledgerReason(EClearanceItem.PENDING_FUEL),
        waitingOf(EClearanceItem.PENDING_FUEL)
      ),
    ],
  };

  // Money is settled from the last working day on, so before that it is not open yet.
  const isSettling = isDraft(settlement) && !isWorking;
  const dueNow = (isDue: boolean): number => (isSettling && isDue ? 1 : 0);
  const dueEntries = (kind: TSettlementEntryKind): number =>
    isSettling ? entriesToAdd(settlement, kind).length : 0;
  const openOf: Record<ESettlementStep, number> = {
    [ESettlementStep.ASSETS]: countOf(EClearanceItem.ASSETS),
    [ESettlementStep.VEHICLES]: countOf(EClearanceItem.VEHICLES),
    [ESettlementStep.SITES]: countOf(EClearanceItem.SITES),
    [ESettlementStep.ATTENDANCE]: countOf(EClearanceItem.PENDING_ATTENDANCE),
    [ESettlementStep.LEAVE_APPROVAL]: countOf(EClearanceItem.PENDING_LEAVES),
    [ESettlementStep.SALARY]:
      countOf(EClearanceItem.UNPAID_PAYSLIPS) +
      dueNow(payslipState(settlement) !== ESettlementPayslipState.PAID),
    [ESettlementStep.LEAVE]: dueEntries(ESettlementLineKind.LEAVE),
    [ESettlementStep.NOTICE]: dueEntries(ESettlementLineKind.NOTICE),
    [ESettlementStep.EXPENSE]:
      dueEntries(ESettlementLineKind.SALARY_ADJUSTMENT) +
      countOf(EClearanceItem.PENDING_EXPENSES) +
      dueNow(ledgerBalance(settlement, ESettlementLedger.EXPENSE) !== 0),
    [ESettlementStep.FUEL]:
      countOf(EClearanceItem.PENDING_FUEL) +
      dueNow(ledgerBalance(settlement, ESettlementLedger.FUEL) !== 0),
  };

  const statusOf = (step: ESettlementStep): ISettlementStepStatus => {
    if (isCancelled) {
      return STATUS.NOT_CHECKED;
    }
    if (step === ESettlementStep.ATTENDANCE && !openOf[step] && daysToCome) {
      return STATUS.DAYS_TO_COME(daysLabel(daysToCome));
    }
    if (isWorking && !openOf[step] && MONEY_STEPS.includes(step)) {
      return STATUS.AFTER_LAST_DAY;
    }
    return openStatus(openOf[step]);
  };

  const steps = SETTLEMENT_STEPS.map((step): ISettlementStepView => {
    const stepStatus = statusOf(step);
    const filled = sections[step].filter(({ items }) => items.length);
    const items = filled.flatMap(part => part.items);
    const ledger = SETTLEMENT_STEP_LEDGER[step];
    const money = toMoney(
      items,
      ledger && isDraft(settlement) ? ledgerTotal(settlement, ledger) : null
    );
    return {
      step,
      ...SETTLEMENT_STEP[step],
      summary: isCancelled
        ? ''
        : stepSummary(SETTLEMENT_STEP[step].hint, sections[step], filled),
      status: stepStatus,
      isDone: stepStatus.tone === EJobApplicationStageTone.DONE,
      open: openOf[step],
      items: money ? [] : items,
      money,
      // Only when something is listed: with nothing left there is nothing to open.
      link: items.length ? toLink(step, employee.id) : null,
      actions: sections[step].flatMap(({ action }) => action ?? []),
    };
  });
  const done = steps.filter(({ isDone }) => isDone).length;

  return {
    steps,
    progress: SETTLEMENT_PAGE_TEXT.PROGRESS(done, steps.length),
    progressPercent: (done / steps.length) * 100,
  };
};

/** The step to show open: the asked one, or the first with something to do. */
export const stepToOpen = (
  steps: ISettlementStepView[],
  asked: string | undefined
): ESettlementStep | null => {
  if (asked === SETTLEMENT_NO_STEP) {
    return null;
  }
  const target =
    steps.find(({ step }) => step === asked) ??
    steps.find(({ open }) => open > 0);
  return target?.step ?? null;
};

/** Why the settlement cannot be closed now, open steps included; undefined when it can. */
export const pageCloseBlockReason = (
  settlement: IFinalSettlementDto,
  steps: ISettlementStepView[],
  today: string
): string | undefined => {
  const reason = settlingBlockReason(settlement, today);
  if (reason) {
    return reason;
  }
  const open = steps.filter(step => step.open).map(({ label }) => label);
  return open.length ? BLOCKED.OPEN(open.join('; ')) : undefined;
};

export const toSettlementHero = (
  settlement: IFinalSettlementDto
): ISettlementHeroView => {
  const { employee, closedOn } = settlement;
  const notice = noticeText(settlement);
  const { CARD } = FINAL_SETTLEMENT_TEXT;
  return {
    initials: toInitials(employee.name),
    name: employee.name,
    info: employeeInfo(settlement),
    status: FINAL_SETTLEMENT_STATUS[settlement.status],
    facts: [
      fact(CARD.EXIT, EXIT_TYPE_LABELS[settlement.exitType]),
      fact(CARD.LAST_DAY, formatDay(settlement.lastWorkingDate)),
      fact(CARD.JOINED, dayOrNull(employee.dateOfJoining)),
      ...(notice ? [fact(CARD.NOTICE, notice)] : []),
      ...(closedOn ? [fact(CARD.CLOSED, formatDay(closedOn))] : []),
    ],
  };
};
