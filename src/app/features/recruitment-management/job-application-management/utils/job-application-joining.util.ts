import {
  formatOfferDateTime,
  formatOfferDay,
} from '@features/career-portal/utils/candidate-offer.util';
import { EJoiningStatus } from '@features/career-portal/types/candidate-joining.enum';
import { IJoiningViewDto } from '@features/career-portal/types/candidate-joining.dto';
import {
  JOB_APPLICATION_JOINING_CARD,
  JOB_APPLICATION_JOINING_MESSAGES,
  JOB_APPLICATION_JOINING_STATUS,
} from '../constants/job-application-joining.constants';
import { EJobApplicationStageTone } from '../types/job-application.enum';
import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '../types/job-application.interface';
import { IJobApplicationJoiningPanelDto } from '../types/job-application-joining.dto';
import { IJobApplicationJoiningView } from '../types/job-application-joining.interface';
import { toCardNote, toCardStep } from './job-application-card.util';

const CARD = JOB_APPLICATION_JOINING_CARD;
const TEXT = JOB_APPLICATION_JOINING_MESSAGES;

const byTime = <T extends { at: string }>(events: T[]): T[] =>
  [...events].sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
  );

/** The letter's pill: an accepted letter on or after the joining day needs HR. */
export const joiningStatusMeta = (
  panel: IJobApplicationJoiningPanelDto,
  joining: IJoiningViewDto
): { label: string; tone: EJobApplicationStageTone } => {
  const meta = JOB_APPLICATION_JOINING_STATUS[joining.status];
  return joining.status === EJoiningStatus.ACCEPTED && panel.canMarkJoined
    ? { ...meta, tone: EJobApplicationStageTone.ACTION }
    : meta;
};

const joiningFields = (
  panel: IJobApplicationJoiningPanelDto,
  joining: IJoiningViewDto
): IJobApplicationCardField[] => [
  { ...CARD.REF, value: joining.refNumber },
  { ...CARD.JOINING, value: formatOfferDay(joining.joiningDate) },
  { ...CARD.ISSUED, value: formatOfferDateTime(joining.issuedAt) },
  ...(joining.acceptedAt
    ? [{ ...CARD.ACCEPTED, value: formatOfferDateTime(joining.acceptedAt) }]
    : []),
  ...(joining.joinedAt
    ? [{ ...CARD.JOINED, value: formatOfferDateTime(joining.joinedAt) }]
    : []),
  ...(joining.employeeId
    ? [{ ...CARD.EMPLOYEE, value: joining.employeeId }]
    : panel.nextEmployeeId
      ? [{ ...CARD.NEXT_EMPLOYEE, value: panel.nextEmployeeId }]
      : []),
];

const joiningSteps = (joining: IJoiningViewDto): IJobApplicationCardStep[] =>
  byTime(joining.events).map(event => {
    const { tone, ...step } = CARD.STEP[event.kind];
    return toCardStep(
      step,
      formatOfferDateTime(event.at),
      event.actorName,
      tone
    );
  });

const joiningNotes = (joining: IJoiningViewDto): IJobApplicationCardNote[] =>
  byTime(joining.events)
    .filter(event => !!event.note)
    .map(event =>
      toCardNote({
        label: CARD.EVENT[event.kind].label,
        text: event.note ?? '',
        byName: event.actorName,
        at: formatOfferDateTime(event.at),
        tone: CARD.EVENT[event.kind].tone,
      })
    );

/** The joining panel: the letter card, or why there is none yet. */
export const toJobApplicationJoiningView = (
  panel: IJobApplicationJoiningPanelDto
): IJobApplicationJoiningView => {
  const { joining } = panel;
  const status = joining ? joiningStatusMeta(panel, joining) : null;
  return {
    card:
      joining && status
        ? {
            title: TEXT.CARD_TITLE,
            subtitle: TEXT.SUBTITLE(joining.refNumber, joining.issueNumber),
            statusLabel: status.label,
            statusTone: status.tone,
            fields: joiningFields(panel, joining),
            steps: joiningSteps(joining),
            notes: joiningNotes(joining),
          }
        : null,
    canPreview: !!panel.offerId && !joining,
    canSend: panel.canSend,
    canMarkJoined: panel.canMarkJoined,
    markJoinedLockedReason:
      joining?.status === EJoiningStatus.ACCEPTED && panel.isBeforeJoiningDate
        ? TEXT.MARK_JOINED_LOCKED(formatOfferDay(joining.joiningDate))
        : null,
    emptyText: !panel.joiningDate
      ? TEXT.NOT_READY
      : panel.canSend
        ? TEXT.READY(formatOfferDay(panel.joiningDate))
        : panel.isBeforeJoiningDate
          ? TEXT.SEND_LOCKED(formatOfferDay(panel.joiningDate))
          : TEXT.NOT_READY,
  };
};
