import { formatOfferDay } from '@features/recruitment-shared/utils/candidate-offer.util';
import { IJobApplicationCardField } from '@features/recruitment-shared/types/recruitment-card.interface';
import {
  toCardNote,
  toCardStep,
} from '@features/recruitment-shared/utils/job-application-card.util';
import { RECRUITMENT_JOINING_CARD } from '../constants/recruitment-card.constants';
import {
  IRecruitmentCardBody,
  IRecruitmentCardContext,
  IRecruitmentJoiningFacts,
} from '../types/recruitment-card.interface';
import {
  actorLabel,
  cardTime,
  oldestFirst,
} from './recruitment-card-base.util';

const CARD = RECRUITMENT_JOINING_CARD;

/** What the letter says and where it stands; what a side does not know is left out. */
const joiningFields = (
  facts: IRecruitmentJoiningFacts
): IJobApplicationCardField[] => {
  const optional = (
    meta: { label: string; icon: string },
    value: string | null
  ): IJobApplicationCardField[] => (value ? [{ ...meta, value }] : []);
  return [
    ...optional(CARD.FIELD.REF, facts.refNumber),
    { ...CARD.FIELD.JOINING, value: formatOfferDay(facts.joiningDate) },
    ...optional(CARD.FIELD.DESIGNATION, facts.designation),
    ...optional(CARD.FIELD.LOCATION, facts.workLocation),
    ...optional(
      CARD.FIELD.ISSUED,
      facts.issuedAt ? cardTime(facts.issuedAt) : null
    ),
    ...optional(
      CARD.FIELD.ACCEPTED,
      facts.acceptedAt ? cardTime(facts.acceptedAt) : null
    ),
    ...optional(
      CARD.FIELD.JOINED,
      facts.joinedAt ? cardTime(facts.joinedAt) : null
    ),
    ...(facts.employeeId
      ? optional(CARD.FIELD.EMPLOYEE, facts.employeeId)
      : optional(CARD.FIELD.NEXT_EMPLOYEE, facts.nextEmployeeId)),
  ];
};

/** The appointment letter's card body, the same for HR and the candidate. */
export const toJoiningCardBody = (
  facts: IRecruitmentJoiningFacts,
  ctx: IRecruitmentCardContext
): IRecruitmentCardBody => {
  const events = oldestFirst(facts.events);
  return {
    fields: joiningFields(facts),
    steps: events.map(event => {
      const { tone, ...step } = CARD.STEP[event.kind];
      return toCardStep(
        step,
        cardTime(event.at),
        actorLabel(ctx, event.actorType, event.actorName),
        tone
      );
    }),
    notes: events.flatMap(event =>
      event.note
        ? [
            toCardNote({
              label: CARD.NOTE[event.kind],
              text: event.note,
              byName: actorLabel(ctx, event.actorType, event.actorName),
              at: cardTime(event.at),
              tone: CARD.STEP[event.kind].tone,
            }),
          ]
        : []
    ),
  };
};
