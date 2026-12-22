import { ICONS } from '@shared/constants';
import { JOB_APPLICATION_STAGE_TONE_STYLE } from '@features/recruitment-shared/constants/recruitment-card.constants';
import {
  formatOfferDateTime as formatDateTime,
  formatOfferDay as formatDay,
} from '@features/recruitment-shared/utils/candidate-offer.util';
import {
  EXIT_TYPE_LABELS,
  RESIGNATION_STATUS,
} from '@features/resignation-management/constants/resignation.constants';
import { FINAL_SETTLEMENT_STATUS } from '@features/final-settlement-management/constants/final-settlement.constants';
import { EFinalSettlementStatus } from '@features/final-settlement-management/types/final-settlement.enum';
import { EMPLOYMENT_HISTORY_TEXT } from '../constants/employment-history.constants';
import { IEmploymentPeriodDto } from '../types/employee.dto';
import {
  IEmploymentHistoryCard,
  IEmploymentHistoryLine,
} from '../types/employee.interface';

const TEXT = EMPLOYMENT_HISTORY_TEXT;

type IPeriodState = (typeof TEXT.STATE)[keyof typeof TEXT.STATE];

const stateOf = (period: IEmploymentPeriodDto): IPeriodState => {
  if (!period.isCurrent) {
    return TEXT.STATE.LEFT;
  }
  return period.leftOn ? TEXT.STATE.LEAVING : TEXT.STATE.WORKING;
};

const titleOf = (period: IEmploymentPeriodDto): string => {
  const joined = period.joinedOn
    ? TEXT.JOINED(formatDay(period.joinedOn))
    : TEXT.NO_JOINING_DATE;
  if (!period.leftOn) {
    return joined;
  }
  const left = formatDay(period.leftOn);
  return `${joined} → ${period.isCurrent ? TEXT.LAST_DAY(left) : TEXT.LEFT(left)}`;
};

const linesOf = (period: IEmploymentPeriodDto): IEmploymentHistoryLine[] => {
  const lines: IEmploymentHistoryLine[] = [];
  const { exit, rejoin } = period;
  if (exit) {
    lines.push({
      icon: ICONS.EMPLOYEE.RESIGNATION,
      text: TEXT.EXIT(
        EXIT_TYPE_LABELS[exit.type],
        exit.on ? formatDay(exit.on) : '',
        RESIGNATION_STATUS[exit.status].label
      ),
      meta: null,
    });
    if (exit.settlement) {
      const { status, closedAt } = exit.settlement;
      lines.push({
        icon: ICONS.EMPLOYEE.FINAL_SETTLEMENT,
        text:
          status === EFinalSettlementStatus.CLOSED && closedAt
            ? TEXT.SETTLEMENT_CLOSED(formatDateTime(closedAt))
            : TEXT.SETTLEMENT(FINAL_SETTLEMENT_STATUS[status].label),
        meta: null,
      });
    }
  }
  if (rejoin) {
    lines.push({
      icon: ICONS.EMPLOYEE.REJOIN,
      text: TEXT.REJOINED(formatDay(rejoin.on)),
      meta: rejoin.byName
        ? TEXT.REJOINED_BY(rejoin.byName, formatDateTime(rejoin.at))
        : formatDateTime(rejoin.at),
    });
  }
  return lines;
};

/** One card per time at the company, the latest first. */
export const toEmploymentHistoryCards = (
  periods: IEmploymentPeriodDto[]
): IEmploymentHistoryCard[] =>
  periods.map(period => {
    const state = stateOf(period);
    return {
      title: titleOf(period),
      stateLabel: state.label,
      statePill: JOB_APPLICATION_STAGE_TONE_STYLE[state.tone].pill,
      lines: linesOf(period),
      settlementId: period.exit?.settlement?.id ?? null,
    };
  });
