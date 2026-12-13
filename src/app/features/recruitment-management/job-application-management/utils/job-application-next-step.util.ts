import { ECandidateApplicationStatus } from '@features/recruitment-shared/types/candidate-application.enum';
import { ECandidateTestStatus } from '@features/recruitment-shared/types/candidate-test.enum';
import { EInterviewStatus } from '@features/recruitment-shared/types/candidate-interview.enum';
import { ENextStepTone } from '@features/recruitment-shared/types/application-journey.enum';
import {
  IJourneyFacts,
  INextStep,
} from '@features/recruitment-shared/types/application-journey.interface';
import { INTERVIEW_ROUND_LABELS } from '@features/recruitment-shared/constants/interview.constants';
import { formatInterviewTime } from '@features/recruitment-shared/utils/candidate-interview.util';
import {
  JOB_APPLICATION_NEXT_STEP_BADGES,
  JOB_APPLICATION_NEXT_STEP_TEXT,
} from '../constants/job-application-next-step.constants';
import { IJobApplicationTestDto } from '../types/job-application-test.dto';
import { IJobApplicationInterviewDto } from '../types/job-application-interview.dto';
import { IJobApplicationOfferDto } from '../types/job-application-offer.dto';
import { IJobApplicationSkipDto } from '../types/job-application.dto';
import { IJobApplicationJoiningPanelDto } from '../types/job-application-joining.dto';
import { EJoiningStatus } from '@features/recruitment-shared/types/candidate-joining.enum';
import {
  activeInterviewSkip,
  activeTestSkip,
} from './job-application-skip.util';
import { EOfferStatus } from '@features/recruitment-shared/types/candidate-offer.enum';
import {
  toCounterAsks,
  formatOfferDay,
} from '@features/recruitment-shared/utils/candidate-offer.util';

const TEXT = JOB_APPLICATION_NEXT_STEP_TEXT;

const dateLabel = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const step = (
  tone: ENextStepTone,
  text: { title: string; message: string }
): INextStep => ({
  tone,
  badge: JOB_APPLICATION_NEXT_STEP_BADGES[tone],
  ...text,
});

/** Tests come newest first. */
const latestTest = (
  tests: IJobApplicationTestDto[]
): IJobApplicationTestDto | null =>
  tests.find(test => test.status !== ECandidateTestStatus.CANCELLED) ?? null;

/** Rounds come oldest first. */
const latestRound = (
  interviews: IJobApplicationInterviewDto[]
): IJobApplicationInterviewDto | null =>
  [...interviews]
    .reverse()
    .find(round => round.status !== EInterviewStatus.CANCELLED) ?? null;

/** What the journey row is drawn from, on HR's page. */
export const toHrJourneyFacts = (
  status: ECandidateApplicationStatus,
  appliedOn: string,
  tests: IJobApplicationTestDto[],
  interviews: IJobApplicationInterviewDto[],
  offers: IJobApplicationOfferDto[],
  skips: IJobApplicationSkipDto[]
): IJourneyFacts => {
  const round = latestRound(interviews);
  const [offer] = offers;
  return {
    testSkipped: !!activeTestSkip(skips, tests),
    interviewSkipped: !!activeInterviewSkip(skips, interviews),
    status,
    appliedOn,
    testStatus: latestTest(tests)?.status ?? null,
    interview: round
      ? {
          status: round.status,
          roundNumber: round.roundNumber,
          scheduledAt: round.scheduledAt,
        }
      : null,
    offer: offer ? { status: offer.status, isExpired: offer.isExpired } : null,
  };
};

const testStep = (
  tests: IJobApplicationTestDto[],
  skips: IJobApplicationSkipDto[]
): INextStep => {
  const skip = activeTestSkip(skips, tests);
  if (skip) {
    return step(ENextStepTone.ACTION, TEXT.TEST_SKIPPED(skip.byName));
  }
  const test = latestTest(tests);
  if (!test) {
    return step(ENextStepTone.ACTION, TEXT.SHORTLISTED);
  }
  // Numbered like the test cards: the oldest is Test 1.
  const n = tests.length - tests.indexOf(test);
  switch (test.status) {
    case ECandidateTestStatus.SENT:
      return step(
        ENextStepTone.WAITING,
        TEXT.TEST_SENT(n, dateLabel.format(new Date(test.sentAt)))
      );
    case ECandidateTestStatus.IN_PROGRESS:
      return step(
        ENextStepTone.WAITING,
        TEXT.TEST_IN_PROGRESS(
          n,
          test.deadlineAt ? formatInterviewTime(test.deadlineAt) : null
        )
      );
    case ECandidateTestStatus.SUBMITTED:
      return step(
        ENextStepTone.ACTION,
        TEXT.TEST_SUBMITTED(
          n,
          TEXT.SCORE(test.score ?? 0, test.totalMarks, test.passMarks)
        )
      );
    case ECandidateTestStatus.FAILED:
      return step(ENextStepTone.ACTION, TEXT.TEST_FAILED(n));
    default:
      return step(ENextStepTone.ACTION, TEXT.TEST_PASSED);
  }
};

const interviewStep = (
  interviews: IJobApplicationInterviewDto[],
  skips: IJobApplicationSkipDto[],
  now: number
): INextStep => {
  const skip = activeInterviewSkip(skips, interviews);
  if (skip) {
    return step(ENextStepTone.ACTION, TEXT.INTERVIEWS_SKIPPED(skip.byName));
  }
  const round = latestRound(interviews);
  if (!round) {
    return step(ENextStepTone.ACTION, TEXT.NO_ROUND);
  }
  const name = TEXT.ROUND(
    round.roundNumber,
    INTERVIEW_ROUND_LABELS[round.roundType]
  );
  const when = formatInterviewTime(round.scheduledAt);
  switch (round.status) {
    case EInterviewStatus.SCHEDULED:
      return new Date(round.scheduledAt).getTime() > now
        ? step(
            ENextStepTone.WAITING,
            TEXT.ROUND_UPCOMING(name, when, round.interviewerName)
          )
        : step(ENextStepTone.ACTION, TEXT.ROUND_OVERDUE(name, when));
    case EInterviewStatus.COMPLETED:
      return step(ENextStepTone.ACTION, TEXT.ROUND_HELD(name));
    case EInterviewStatus.ON_HOLD:
      return step(ENextStepTone.ACTION, TEXT.ROUND_ON_HOLD(name));
    case EInterviewStatus.PASSED:
      return step(ENextStepTone.ACTION, TEXT.ROUND_PASSED(name));
    default:
      return step(ENextStepTone.ACTION, TEXT.ROUND_FAILED(name));
  }
};

/** After the offer is accepted: the joining letter, then the joining day. */
const joiningStep = (
  joining: IJobApplicationJoiningPanelDto | null,
  joiningOn: string
): INextStep => {
  const letter = joining?.joining;
  if (!joining) {
    return step(ENextStepTone.GOOD, TEXT.OFFER_ACCEPTED(joiningOn));
  }
  if (!letter) {
    return joining.canSend
      ? step(ENextStepTone.ACTION, TEXT.JOINING_SEND(joiningOn))
      : step(ENextStepTone.WAITING, TEXT.JOINING_WAIT_DAY(joiningOn));
  }
  if (letter.status === EJoiningStatus.SENT) {
    return step(ENextStepTone.WAITING, TEXT.JOINING_SENT(joiningOn));
  }
  return joining.canMarkJoined
    ? step(ENextStepTone.ACTION, TEXT.JOINING_DUE(joiningOn))
    : step(ENextStepTone.WAITING, TEXT.JOINING_ACCEPTED(joiningOn));
};

/** Offers come newest first. */
const offerStep = (
  offers: IJobApplicationOfferDto[],
  joining: IJobApplicationJoiningPanelDto | null
): INextStep => {
  const [offer] = offers;
  if (!offer) {
    return step(ENextStepTone.ACTION, TEXT.OFFERED);
  }
  const replyBy = formatOfferDay(offer.validUntil);
  if (offer.status === EOfferStatus.COUNTERED) {
    return step(
      ENextStepTone.ACTION,
      TEXT.OFFER_COUNTERED(
        offer.counter ? toCounterAsks(offer.counter).join(', ') || null : null
      )
    );
  }
  if (offer.status === EOfferStatus.ACCEPTED) {
    return joiningStep(joining, formatOfferDay(offer.joiningDate));
  }
  if (offer.isExpired) {
    return step(ENextStepTone.ACTION, TEXT.OFFER_EXPIRED(replyBy));
  }
  return step(ENextStepTone.WAITING, TEXT.OFFER_SENT(offer.version, replyBy));
};

/** What HR should do next, in plain words. Null once rejected or withdrawn: the banner says it. */
export const toHrNextStep = (
  status: ECandidateApplicationStatus,
  tests: IJobApplicationTestDto[],
  interviews: IJobApplicationInterviewDto[],
  offers: IJobApplicationOfferDto[],
  skips: IJobApplicationSkipDto[] = [],
  joining: IJobApplicationJoiningPanelDto | null = null,
  now: number = Date.now()
): INextStep | null => {
  switch (status) {
    case ECandidateApplicationStatus.APPLIED:
      return step(ENextStepTone.ACTION, TEXT.APPLIED);
    case ECandidateApplicationStatus.IN_REVIEW:
      return step(ENextStepTone.ACTION, TEXT.IN_REVIEW);
    case ECandidateApplicationStatus.SHORTLISTED:
      return testStep(tests, skips);
    case ECandidateApplicationStatus.INTERVIEW:
      return interviewStep(interviews, skips, now);
    case ECandidateApplicationStatus.OFFERED:
      return offerStep(offers, joining);
    case ECandidateApplicationStatus.HIRED:
      return step(ENextStepTone.GOOD, TEXT.HIRED);
    default:
      return null;
  }
};
