import { JOB_EMPLOYMENT_TYPE_DATA } from '@shared/config';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import {
  CAREER_APPLICATION_MESSAGES,
  CAREER_APPLICATION_STATUS_META,
} from '../constants/career-application.constants';
import { ICandidateApplicationDto } from '../types/candidate-application.dto';
import {
  ECandidateApplicationStatus,
  ECareerApplicationFilter,
  ECareerStage,
} from '@features/recruitment-shared/types/candidate-application.enum';
import {
  ICareerApplicationCard,
  ICareerStage,
  ICareerStageCardView,
  ICareerStageDef,
} from '../types/candidate.interface';
import { IJourneyStep } from '@features/recruitment-shared/types/application-journey.interface';
import { EJourneyStepState } from '@features/recruitment-shared/types/application-journey.enum';
import { EOfferStatus } from '@features/recruitment-shared/types/candidate-offer.enum';
import {
  toInitials,
  toActionByLine,
} from '@features/recruitment-shared/utils/recruitment-format.util';
import { toStageCards } from './career-cards.util';
import {
  journeyCurrentIndex,
  toApplicationJourney,
} from '@features/recruitment-shared/utils/application-journey.util';
import { JOURNEY_STEP_STYLES } from '@features/recruitment-shared/constants/application-journey.constants';
import {
  toCandidateJourneyFacts,
  toCandidateNextStep,
} from './candidate-next-step.util';
import { CAREER_JOURNEY_CLOSED_TEXT } from '../constants/career-journey.constants';
import {
  CAREER_STAGE_DECIDED_STATES,
  CAREER_STAGE_TEXT,
  CAREER_STAGES,
} from '../constants/career-stage.constants';
import { CAREER_JOINING_TEXT } from '../constants/career-joining.constants';

const dateLabel = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export const toApplicationCard = (
  application: ICandidateApplicationDto
): ICareerApplicationCard => {
  const { job } = application;
  const appliedOn = dateLabel.format(new Date(application.appliedAt));
  // Newest first: a rejection is reversed when a newer note reopened the application.
  const actionNotes = application.hrMessages.map((message, index) => ({
    note: message.note,
    tag:
      message.status === ECandidateApplicationStatus.REJECTED &&
      application.hrMessages
        .slice(0, index)
        .some(
          newer => newer.fromStatus === ECandidateApplicationStatus.REJECTED
        )
        ? CAREER_APPLICATION_MESSAGES.REVERSED
        : null,
    label:
      message.fromStatus === ECandidateApplicationStatus.REJECTED
        ? CAREER_APPLICATION_MESSAGES.REOPENED
        : CAREER_APPLICATION_STATUS_META[message.status].label,
    byLine: toActionByLine(
      message.fromStatus === ECandidateApplicationStatus.REJECTED
        ? CAREER_APPLICATION_MESSAGES.REOPENED
        : CAREER_APPLICATION_STATUS_META[message.status].label,
      message.byName,
      message.at
    ),
  }));
  const isWithdrawn =
    application.status === ECandidateApplicationStatus.WITHDRAWN;
  const facts = toCandidateJourneyFacts(application, appliedOn);
  const currentIndex = journeyCurrentIndex(facts);
  // An accepted offer moves the candidate on to joining: the appointment letter lives there.
  const isJoining =
    application.status === ECandidateApplicationStatus.OFFERED &&
    application.offer?.status === EOfferStatus.ACCEPTED;
  const currentStage = isJoining
    ? ECareerStage.JOINING
    : (CAREER_STAGES.find(stage => stage.steps.includes(currentIndex))?.key ??
      ECareerStage.APPLICATION);
  const cards = toStageCards(application, currentStage);
  const journey = toApplicationJourney(facts, CAREER_JOURNEY_CLOSED_TEXT);
  return {
    id: application.id,
    status: application.status,
    statusMeta: CAREER_APPLICATION_STATUS_META[application.status],
    appliedOn,
    updatedOn: dateLabel.format(new Date(application.statusChangedAt)),
    canWithdraw: application.canWithdraw,
    canApplyAgain: isWithdrawn && job.isAcceptingApplications,
    jobId: job.id,
    jobTitle: job.title,
    designationLabel: job.designationLabel,
    location: job.location,
    employmentTypeLabel: getMappedValueFromArrayOfObjects(
      JOB_EMPLOYMENT_TYPE_DATA,
      job.employmentType
    ),
    initials: toInitials(job.title),
    isJobOpen: job.isAcceptingApplications,
    actionNotes,
    nextStep: toCandidateNextStep(application, actionNotes[0] ?? null),
    currentStage,
    stages: CAREER_STAGES.map(def => {
      const stage = toStage(def, journey, cards[def.key] ?? []);
      return isJoining
        ? toJoiningPhase(
            stage,
            application.offer?.joiningStatus
              ? CAREER_JOINING_TEXT.STATUS[application.offer.joiningStatus]
                  .label
              : CAREER_STAGE_TEXT.LETTER_DUE
          )
        : stage;
    }),
  };
};

/** After the offer is accepted: the offer stage is done and joining is the one in progress. */
const toJoiningPhase = (
  stage: ICareerStage,
  joiningNote: string
): ICareerStage => {
  switch (stage.key) {
    case ECareerStage.OFFER:
      return {
        ...stage,
        state: EJourneyStepState.DONE,
        icon: JOURNEY_STEP_STYLES[EJourneyStepState.DONE].icon,
      };
    case ECareerStage.JOINING:
      return { ...stage, state: EJourneyStepState.CURRENT, note: joiningNote };
    default:
      return stage;
  }
};

/**
 * One stage from its journey steps. The application stage folds applied, review and shortlist
 * into one: it stands where the furthest of them stands, e.g. "Shortlisted · Test or interview next".
 */
const toStage = (
  def: ICareerStageDef,
  journey: IJourneyStep[],
  cards: ICareerStageCardView[]
): ICareerStage => {
  const steps = def.steps.map(index => journey[index]);
  const reached =
    [...steps]
      .reverse()
      .find(step => step.state !== EJourneyStepState.UPCOMING) ?? steps[0];
  const note =
    steps.length === 1
      ? reached.note
      : reached.state === EJourneyStepState.DONE
        ? reached.label
        : [reached.label, reached.note].filter(Boolean).join(' · ');
  const isDecided = CAREER_STAGE_DECIDED_STATES.includes(reached.state);
  return {
    key: def.key,
    title: def.title,
    note,
    state: reached.state,
    icon: isDecided ? JOURNEY_STEP_STYLES[reached.state].icon : def.icon,
    cards,
    count: cards.length,
  };
};

export const matchesApplicationFilter = (
  card: ICareerApplicationCard,
  filter: ECareerApplicationFilter
): boolean => {
  if (filter === ECareerApplicationFilter.ALL) {
    return true;
  }
  return filter === ECareerApplicationFilter.ACTIVE
    ? card.statusMeta.isActive
    : !card.statusMeta.isActive;
};
