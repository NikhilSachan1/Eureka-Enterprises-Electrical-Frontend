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
} from '../types/candidate-application.enum';
import { ICareerApplicationCard } from '../types/candidate.interface';
import { toInitials } from './career-job.util';
import { toApplicationTestCard } from './candidate-test.util';
import { toActionByLine } from './career-date.util';
import { toInterviewCard } from './candidate-interview.util';
import { toApplicationJourney } from './application-journey.util';
import {
  toCandidateJourneyFacts,
  toCandidateNextStep,
} from './candidate-next-step.util';
import { CAREER_JOURNEY_CLOSED_TEXT } from '../constants/career-journey.constants';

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
  const actionNotes = application.hrMessages.map(message => ({
    note: message.note,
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
    test: toApplicationTestCard(application.test),
    // Newest round first: the one the candidate needs is on top.
    interviews: [...application.interviews].reverse().map(toInterviewCard),
    actionNotes,
    journey: toApplicationJourney(
      toCandidateJourneyFacts(application, appliedOn),
      CAREER_JOURNEY_CLOSED_TEXT
    ),
    nextStep: toCandidateNextStep(application, actionNotes[0] ?? null),
    updateCount:
      application.interviews.length +
      (application.test ? 1 : 0) +
      actionNotes.length,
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
