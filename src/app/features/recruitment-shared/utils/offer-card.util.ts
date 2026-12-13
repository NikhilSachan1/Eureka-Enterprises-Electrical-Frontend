import {
  EOfferEventKind,
  EOfferStatus,
} from '@features/recruitment-shared/types/candidate-offer.enum';
import {
  IOfferEventDto,
  IOfferTermsDto,
} from '@features/recruitment-shared/types/candidate-offer.dto';
import { OFFER_TEXT } from '@features/recruitment-shared/constants/offer.constants';
import {
  formatMoney,
  formatOfferDay,
  toCounterAsks,
  toOfferChangeLines,
} from '@features/recruitment-shared/utils/candidate-offer.util';
import { JOB_APPLICATION_CARD_VALUE_CLASS } from '@features/recruitment-shared/constants/job-application-card.constants';
import { EJobApplicationCardNoteTone } from '@features/recruitment-shared/types/recruitment-card.enum';
import { IJobApplicationCardField } from '@features/recruitment-shared/types/recruitment-card.interface';
import {
  toCardNote,
  toCardStep,
} from '@features/recruitment-shared/utils/job-application-card.util';
import { RECRUITMENT_OFFER_CARD } from '../constants/recruitment-card.constants';
import { ERecruitmentViewer } from '../types/recruitment-card.enum';
import {
  IRecruitmentCardBody,
  IRecruitmentCardContext,
} from '../types/recruitment-card.interface';
import {
  actorLabel,
  cardTime,
  oldestFirst,
} from './recruitment-card-base.util';

const CARD = RECRUITMENT_OFFER_CARD;

/** Still waiting on an answer: the reply-by date matters. */
const OPEN_STATUSES: readonly EOfferStatus[] = [
  EOfferStatus.SENT,
  EOfferStatus.COUNTERED,
];

/** The monthly gross, with its move from the version before when there is one. */
const grossField = (
  offer: IOfferTermsDto,
  previous: IOfferTermsDto | null
): IJobApplicationCardField => {
  const gross = formatMoney(offer.salary.grossSalary);
  const diff = previous
    ? offer.salary.grossSalary - previous.salary.grossSalary
    : 0;
  if (!previous || !diff) {
    return { ...CARD.FIELD.GROSS, value: gross };
  }
  const change = `${diff > 0 ? '+' : '−'}${formatMoney(Math.abs(diff))}`;
  return {
    ...CARD.FIELD.GROSS,
    value: `${gross} (${CARD.GROSS_CHANGE(change, previous.version)})`,
    valueClass:
      diff > 0
        ? JOB_APPLICATION_CARD_VALUE_CLASS.GOOD
        : JOB_APPLICATION_CARD_VALUE_CLASS.BAD,
  };
};

/** Money, dates, role, place, probation, notice and other terms: everything the letter says. */
const offerFields = (
  offer: IOfferTermsDto,
  previous: IOfferTermsDto | null
): IJobApplicationCardField[] => [
  grossField(offer, previous),
  {
    ...CARD.FIELD.TAKE_HOME,
    value: formatMoney(offer.salary.netSalary),
  },
  { ...CARD.FIELD.CTC, value: formatMoney(offer.salary.annualCtc) },
  { ...CARD.FIELD.JOINING, value: formatOfferDay(offer.joiningDate) },
  ...(OPEN_STATUSES.includes(offer.status) && !offer.isExpired
    ? [{ ...CARD.FIELD.REPLY_BY, value: formatOfferDay(offer.validUntil) }]
    : []),
  { ...CARD.FIELD.DESIGNATION, value: offer.designation },
  ...(offer.workLocation
    ? [{ ...CARD.FIELD.LOCATION, value: offer.workLocation }]
    : []),
  {
    ...CARD.FIELD.PROBATION,
    value:
      offer.isProbation && offer.probationMonths
        ? OFFER_TEXT.PROBATION(offer.probationMonths, offer.probationNoticeDays)
        : OFFER_TEXT.NO_PROBATION,
  },
  { ...CARD.FIELD.NOTICE, value: OFFER_TEXT.NOTICE(offer.noticePeriodDays) },
  ...(offer.terms
    ? [
        {
          ...CARD.FIELD.OTHER_TERMS,
          value: offer.terms,
          valueClass: 'whitespace-pre-line',
        },
      ]
    : []),
];

/** What the candidate asked for, or which terms HR changed, as the note's detail line. */
const noteDetail = (
  offer: IOfferTermsDto,
  event: IOfferEventDto
): string | null => {
  const lines =
    event.kind === EOfferEventKind.COUNTERED && offer.counter
      ? toCounterAsks(offer.counter)
      : toOfferChangeLines(event.changes);
  return lines.length ? lines.join(' · ') : null;
};

/**
 * One offer version's card body, the same for HR and the candidate: the terms, each step with
 * who did it, and what each side wrote. HR also sees a hint once the reply date has passed.
 */
export const toOfferCardBody = (
  offer: IOfferTermsDto,
  events: IOfferEventDto[],
  ctx: IRecruitmentCardContext,
  previous: IOfferTermsDto | null = null
): IRecruitmentCardBody => {
  const ordered = oldestFirst(events);
  const notes = ordered.flatMap(event => {
    const detail = noteDetail(offer, event);
    const text = event.note ?? null;
    if (!text && !detail) {
      return [];
    }
    return [
      toCardNote({
        label: CARD.NOTE[event.kind],
        detail: text ? detail : null,
        text: text ?? detail ?? '',
        byName: actorLabel(ctx, event.actorType, event.actorName),
        at: cardTime(event.at),
        tone: CARD.STEP[event.kind].tone,
      }),
    ];
  });
  return {
    fields: offerFields(offer, previous),
    steps: ordered.map(event => {
      const { tone, ...step } = CARD.STEP[event.kind];
      return toCardStep(
        step,
        cardTime(event.at),
        actorLabel(ctx, event.actorType, event.actorName),
        tone
      );
    }),
    notes:
      offer.isExpired && ctx.viewer === ERecruitmentViewer.HR
        ? [
            ...notes,
            toCardNote({
              label: CARD.EXPIRED,
              text: CARD.EXPIRED_HINT,
              tone: EJobApplicationCardNoteTone.NEUTRAL,
            }),
          ]
        : notes,
  };
};
