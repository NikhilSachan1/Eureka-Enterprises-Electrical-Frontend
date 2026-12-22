import { ICONS } from '@shared/constants';
import { IOptionDropdown } from '@shared/types';
import { transformDateFormat } from '@shared/utility';
import { JOB_APPLICATION_CARD_NOTE_TONE } from '@features/recruitment-shared/constants/job-application-card.constants';
import { IJobApplicationHistoryStep } from '@features/recruitment-shared/types/recruitment-card.interface';
import {
  toCardNote,
  toCardStep,
} from '@features/recruitment-shared/utils/job-application-card.util';
import {
  formatOfferDateTime as formatDateTime,
  formatOfferDay as formatDay,
} from '@features/recruitment-shared/utils/candidate-offer.util';
import {
  EXIT_TYPE_LABELS,
  RESIGNATION_EVENT,
  RESIGNATION_REASON_LABELS,
  RESIGNATION_STATUS,
  RESIGNATION_TEXT,
  TERMINATED_STATUS,
} from '../constants/resignation.constants';
import {
  EExitType,
  EResignationEventKind,
  EResignationStatus,
  EShortNoticeAction,
} from '../types/resignation.enum';
import {
  IExitCandidateDto,
  IMyResignationResponseDto,
  IRecordResignationRequestDto,
  IResignationDto,
  IResignationGetBaseResponseDto,
  IResignationSubmitRequestDto,
  IResignationTermsRequestDto,
  ITerminateEmployeeRequestDto,
} from '../types/resignation.dto';
import {
  IRecordResignationForm,
  IResignationCard,
  IResignationRow,
  IResignationStatusStyle,
  IResignationTermsForm,
  IReturnItem,
  ISubmitResignationForm,
  ITerminateEmployeeForm,
} from '../types/resignation.interface';

const { BLOCKED, CARD, LIST, MINE, NOTICE } = RESIGNATION_TEXT;
const DAY_MS = 24 * 60 * 60 * 1000;

/** "1 day", "10 days" */
export const daysLabel = (count: number): string =>
  `${count} day${count === 1 ? '' : 's'}`;

/** "2027-01-05" as a calendar day, with no time zone shift. */
export const toDate = (day: string): Date => {
  const [year, month, date] = day.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, date);
};

export const addDays = (date: Date, days: number): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Notice days left unserved on this last day; the same rule as the API. */
export const unservedDays = (noticeEnd: Date, lastDay: Date): number =>
  Math.max(0, Math.round((noticeEnd.getTime() - lastDay.getTime()) / DAY_MS));

export const isTermination = ({ type }: IResignationDto): boolean =>
  type === EExitType.TERMINATION;

const statusStyle = (resignation: IResignationDto): IResignationStatusStyle =>
  isTermination(resignation) &&
  resignation.status === EResignationStatus.ACCEPTED
    ? TERMINATED_STATUS
    : RESIGNATION_STATUS[resignation.status];

/** Why the employee leaves, in words. */
export const reasonLabel = ({ reason }: IResignationDto): string =>
  reason ? RESIGNATION_REASON_LABELS[reason] : LIST.ENDED_BY_COMPANY;

/** When it was sent, or recorded by HR. */
export const recordedOn = (resignation: IResignationDto): string => {
  const day = formatDay(resignation.submittedOn);
  return isTermination(resignation)
    ? CARD.TERMINATED_ON(day)
    : CARD.SUBMITTED_ON(day);
};

/** "10 days not served, waived", or that the notice is fully served. */
const toNoticeInfo = (resignation: IResignationDto): string => {
  if (resignation.noticeDays === 0) {
    return NOTICE.NONE;
  }
  if (resignation.shortNoticeDays === 0) {
    return NOTICE.SERVED;
  }
  const text = NOTICE.NOT_SERVED(daysLabel(resignation.shortNoticeDays));
  if (resignation.status === EResignationStatus.SUBMITTED) {
    return `${text}, ${NOTICE.UNDECIDED}`;
  }
  if (resignation.status !== EResignationStatus.ACCEPTED) {
    return text;
  }
  return `${text}, ${
    resignation.shortNoticeAction === EShortNoticeAction.WAIVE
      ? NOTICE.WAIVE
      : NOTICE.RECOVER
  }`;
};

export const toResignationRow = (
  record: IResignationGetBaseResponseDto
): IResignationRow => {
  const isAccepted = record.status === EResignationStatus.ACCEPTED;
  const { employee } = record;
  return {
    id: record.id,
    employeeName: employee.name,
    employeeInfo: [employee.employeeCode, employee.designation]
      .filter(Boolean)
      .join(' · '),
    type: EXIT_TYPE_LABELS[record.type],
    submittedOn: record.submittedOn,
    reason: reasonLabel(record),
    lastDay: formatDay(
      isAccepted && record.lastWorkingDate
        ? record.lastWorkingDate
        : record.requestedLastDate
    ),
    lastDayInfo: isAccepted ? LIST.LAST_DAY_FIXED : LIST.LAST_DAY_ASKED,
    notice: isTermination(record)
      ? LIST.NOT_APPLICABLE
      : daysLabel(record.noticeDays),
    noticeInfo: isTermination(record) ? '' : toNoticeInfo(record),
    status: statusStyle(record).label,
    originalRawData: record,
  };
};

/** Why HR cannot accept or reject it now; undefined when they can. */
export const decideBlockReason = (
  record: IResignationGetBaseResponseDto
): string | undefined => {
  const { status, canDecide } = record;
  if (canDecide) {
    return undefined;
  }
  if (isTermination(record)) {
    return BLOCKED.TERMINATION;
  }
  return status === EResignationStatus.SUBMITTED
    ? BLOCKED.OWN
    : BLOCKED.ALREADY(RESIGNATION_STATUS[status].label);
};

/** Why HR cannot change or cancel the exit now; undefined when they can. */
export const changeBlockReason = ({
  status,
  canChange,
  isSettled,
  employee,
}: IResignationGetBaseResponseDto): string | undefined => {
  if (canChange) {
    return undefined;
  }
  if (status === EResignationStatus.SUBMITTED) {
    return BLOCKED.NOT_ACCEPTED;
  }
  if (status !== EResignationStatus.ACCEPTED) {
    return BLOCKED.ALREADY(RESIGNATION_STATUS[status].label);
  }
  if (!employee.isActive) {
    return BLOCKED.LEFT;
  }
  return isSettled ? BLOCKED.SETTLED : BLOCKED.OWN;
};

/** The card both HR and the employee see. */
export const toResignationCard = (
  resignation: IResignationDto
): IResignationCard => {
  const { label, tone } = statusStyle(resignation);
  const isAccepted = resignation.status === EResignationStatus.ACCEPTED;
  // A rejoined exit did end: its last day stays on the card.
  const hasLastDay =
    isAccepted || resignation.status === EResignationStatus.REJOINED;
  return {
    title: isTermination(resignation) ? CARD.TERMINATION_TITLE : CARD.TITLE,
    subtitle: recordedOn(resignation),
    statusLabel: label,
    statusTone: tone,
    fields: [
      ...(hasLastDay && resignation.lastWorkingDate
        ? [
            {
              icon: ICONS.COMMON.CALENDAR,
              label: CARD.LAST_DAY,
              value: formatDay(resignation.lastWorkingDate),
            },
          ]
        : []),
      ...(isTermination(resignation)
        ? []
        : [
            {
              icon: ICONS.COMMON.CALENDAR_CLOCK,
              label: CARD.ASKED_DAY,
              value: formatDay(resignation.requestedLastDate),
            },
            {
              icon: ICONS.COMMON.CLOCK,
              label: CARD.NOTICE,
              value: resignation.noticeDays
                ? CARD.NOTICE_TILL(
                    daysLabel(resignation.noticeDays),
                    formatDay(resignation.noticeEndDate)
                  )
                : NOTICE.NONE,
            },
          ]),
      ...(resignation.shortNoticeDays
        ? [
            {
              icon: ICONS.COMMON.EXCLAMATION_TRIANGLE,
              label: CARD.UNSERVED,
              value: toNoticeInfo(resignation),
            },
          ]
        : []),
    ],
    steps: resignation.events.map(event =>
      toCardStep(
        RESIGNATION_EVENT[event.kind],
        formatDateTime(event.at),
        event.actorName,
        RESIGNATION_EVENT[event.kind].tone
      )
    ),
    notes: resignation.events.flatMap(event => {
      if (!event.note) {
        return [];
      }
      const { label: eventLabel, tone: eventTone } =
        RESIGNATION_EVENT[event.kind];
      return [
        toCardNote({
          label:
            event.kind === EResignationEventKind.SUBMITTED ||
            event.kind === EResignationEventKind.RECORDED
              ? reasonLabel(resignation)
              : eventLabel,
          detail:
            event.kind === EResignationEventKind.CHANGED &&
            event.lastWorkingDate
              ? CARD.CHANGED_TO(formatDay(event.lastWorkingDate))
              : null,
          text: event.note,
          byName: event.actorName,
          at: formatDateTime(event.at),
          tone: eventTone,
        }),
      ];
    }),
    isMuted: !isAccepted && resignation.status !== EResignationStatus.SUBMITTED,
  };
};

/** The same history as a timeline of its own, the latest first. */
export const toResignationHistory = (
  resignation: IResignationDto
): IJobApplicationHistoryStep[] =>
  resignation.events
    .map((event): IJobApplicationHistoryStep => {
      const style = RESIGNATION_EVENT[event.kind];
      const isStart =
        event.kind === EResignationEventKind.SUBMITTED ||
        event.kind === EResignationEventKind.RECORDED;
      return {
        ...toCardStep(
          style,
          formatDateTime(event.at),
          event.actorName,
          style.tone
        ),
        iconBox: JOB_APPLICATION_CARD_NOTE_TONE[style.tone].iconBox,
        noteLabel: isStart ? reasonLabel(resignation) : null,
        note: event.note,
      };
    })
    .reverse();

/** How far the last working day is, in words; null until HR has fixed one. */
export const lastDayCountdown = (
  { status, lastWorkingDate }: IResignationDto,
  today: string
): string | null => {
  if (status !== EResignationStatus.ACCEPTED || !lastWorkingDate) {
    return null;
  }
  const left = Math.round(
    (toDate(lastWorkingDate).getTime() - toDate(today).getTime()) / DAY_MS
  );
  if (left > 0) {
    return MINE.DAYS_LEFT(daysLabel(left));
  }
  return left === 0 ? MINE.LAST_DAY_TODAY : MINE.LAST_DAY_OVER;
};

/** What the employee still holds, by name. */
export const toReturnList = ({
  assets,
  vehicles,
}: NonNullable<IMyResignationResponseDto['settlement']>): IReturnItem[] => [
  ...assets.map(({ id, name, assetCode }) => ({
    id,
    icon: ICONS.ASSET.BOX,
    name,
    code: assetCode,
  })),
  ...vehicles.map(({ id, registrationNo }) => ({
    id,
    icon: ICONS.ASSET.CAR,
    name: registrationNo,
    code: null,
  })),
];

/** The accept dialog starts from what the employee asked; the change dialog from what HR fixed. */
export const toTermsFormValues = (
  resignation: IResignationDto
): Partial<IResignationTermsForm> => ({
  lastWorkingDate: toDate(
    resignation.lastWorkingDate ?? resignation.requestedLastDate
  ),
  noticeDays: resignation.noticeDays,
  shortNoticeAction: resignation.shortNoticeAction,
  note: null,
});

export const toTermsRequest = (
  form: IResignationTermsForm,
  isShort: boolean
): IResignationTermsRequestDto => ({
  lastWorkingDate: form.lastWorkingDate
    ? transformDateFormat(form.lastWorkingDate)
    : '',
  noticeDays: Number(form.noticeDays ?? 0),
  ...(isShort && form.shortNoticeAction
    ? { shortNoticeAction: form.shortNoticeAction }
    : {}),
  note: form.note,
});

export const toSubmitRequest = (
  form: ISubmitResignationForm
): IResignationSubmitRequestDto =>
  ({
    reason: form.reason,
    note: form.note?.trim() ?? '',
    requestedLastDate: form.requestedLastDate
      ? transformDateFormat(form.requestedLastDate)
      : '',
  }) as IResignationSubmitRequestDto;

export const toExitCandidateOptions = (
  candidates: IExitCandidateDto[]
): IOptionDropdown[] =>
  candidates.map(({ id, name, employeeCode }) => ({
    label: employeeCode ? `${name} (${employeeCode})` : name,
    value: id,
  }));

const toDay = (date: Date | null): string =>
  date ? transformDateFormat(date) : '';

export const toRecordRequest = (
  form: IRecordResignationForm
): IRecordResignationRequestDto =>
  ({
    userId: form.userId ?? '',
    reason: form.reason,
    note: form.note ?? '',
    submittedOn: toDay(form.submittedOn),
    ...(form.requestedLastDate
      ? { requestedLastDate: toDay(form.requestedLastDate) }
      : {}),
  }) as IRecordResignationRequestDto;

export const toTerminateRequest = (
  form: ITerminateEmployeeForm
): ITerminateEmployeeRequestDto => ({
  userId: form.userId ?? '',
  lastWorkingDate: toDay(form.lastWorkingDate),
  reason: form.reason ?? '',
});
