import {
  CAREER_NEXT_STEP_BADGES,
  CAREER_NEXT_STEP_TEXT,
} from '../constants/career-journey.constants';
import { CAREER_TEST_STATUS_META } from '../constants/career-test.constants';
import {
  INTERVIEW_MODE_META,
  INTERVIEW_ROUND_LABELS,
} from '@features/recruitment-shared/constants/interview.constants';
import {
  ICandidateApplicationDto,
  ICandidateInterviewDto,
} from '../types/candidate-application.dto';
import { ICandidateTestSummaryDto } from '../types/candidate-test.dto';
import {
  ECandidateApplicationStatus,
  ECareerSkipStage,
} from '@features/recruitment-shared/types/candidate-application.enum';
import { ECandidateTestStatus } from '@features/recruitment-shared/types/candidate-test.enum';
import { EInterviewStatus } from '@features/recruitment-shared/types/candidate-interview.enum';
import { ENextStepTone } from '@features/recruitment-shared/types/application-journey.enum';
import { IJourneyFacts } from '@features/recruitment-shared/types/application-journey.interface';
import {
  ICareerActionNote,
  ICareerNextStep,
} from '../types/candidate.interface';
import { formatInterviewTime } from '@features/recruitment-shared/utils/candidate-interview.util';
import {
  formatMoney,
  formatOfferDay,
} from '@features/recruitment-shared/utils/candidate-offer.util';
import { ICandidateOfferSummaryDto } from '@features/recruitment-shared/types/candidate-offer.dto';
import {
  ECareerOfferResponse,
  EOfferStatus,
} from '@features/recruitment-shared/types/candidate-offer.enum';
import { EJoiningStatus } from '@features/recruitment-shared/types/candidate-joining.enum';

const TEXT = CAREER_NEXT_STEP_TEXT;

/** What a candidate can answer to an open offer. */
const OFFER_ANSWERS: ECareerOfferResponse[] = [
  ECareerOfferResponse.ACCEPT,
  ECareerOfferResponse.COUNTER,
  ECareerOfferResponse.DECLINE,
];

const step = (
  tone: ENextStepTone,
  text: { title: string; message: string },
  extra: Partial<ICareerNextStep> = {}
): ICareerNextStep => ({
  tone,
  badge: CAREER_NEXT_STEP_BADGES[tone],
  ...text,
  testAction: null,
  offerResponse: null,
  joinUrl: null,
  detail: null,
  note: null,
  ...extra,
});

/** Rounds come oldest first. */
const latestRound = (
  interviews: ICandidateInterviewDto[]
): ICandidateInterviewDto | null =>
  [...interviews]
    .reverse()
    .find(round => round.status !== EInterviewStatus.CANCELLED) ?? null;

const liveTest = (
  test: ICandidateTestSummaryDto | null
): ICandidateTestSummaryDto | null =>
  test && test.status !== ECandidateTestStatus.CANCELLED ? test : null;

/** HR skipped this stage, and no test or round came after it. */
export const isStageSkipped = (
  application: ICandidateApplicationDto,
  stage: ECareerSkipStage
): boolean =>
  application.skips.some(skip => skip.stage === stage && skip.isActive);

/** What the journey row is drawn from, on the candidate's card. */
export const toCandidateJourneyFacts = (
  application: ICandidateApplicationDto,
  appliedOn: string
): IJourneyFacts => {
  const round = latestRound(application.interviews);
  return {
    status: application.status,
    appliedOn,
    testSkipped: isStageSkipped(application, ECareerSkipStage.TEST),
    interviewSkipped: isStageSkipped(application, ECareerSkipStage.INTERVIEW),
    testStatus: liveTest(application.test)?.status ?? null,
    interview: round
      ? {
          status: round.status,
          roundNumber: round.roundNumber,
          scheduledAt: round.scheduledAt,
        }
      : null,
    offer: application.offer
      ? {
          status: application.offer.status,
          isExpired: application.offer.isExpired,
        }
      : null,
  };
};

const offerStep = (
  offer: ICandidateOfferSummaryDto | null
): ICareerNextStep => {
  if (!offer) {
    return step(ENextStepTone.WAITING, TEXT.OFFERED);
  }
  const joiningOn = formatOfferDay(offer.joiningDate);
  const answers = (
    responses: ECareerOfferResponse[]
  ): Partial<ICareerNextStep> => ({
    offerResponse: { offerId: offer.id, joiningOn, responses },
  });
  if (offer.canRespond) {
    return step(
      ENextStepTone.ACTION,
      TEXT.OFFER_READY(
        offer.designation,
        formatMoney(offer.salary.grossSalary),
        joiningOn,
        formatOfferDay(offer.validUntil)
      ),
      answers(OFFER_ANSWERS)
    );
  }
  if (offer.isExpired) {
    return step(ENextStepTone.WAITING, TEXT.OFFER_EXPIRED);
  }
  switch (offer.status) {
    case EOfferStatus.COUNTERED:
      return step(ENextStepTone.WAITING, TEXT.OFFER_COUNTERED);
    case EOfferStatus.ACCEPTED:
      if (offer.joiningStatus === EJoiningStatus.SENT) {
        return step(
          ENextStepTone.ACTION,
          TEXT.JOINING_LETTER_READY(joiningOn),
          answers([ECareerOfferResponse.ACCEPT_JOINING])
        );
      }
      return step(
        ENextStepTone.GOOD,
        offer.joiningStatus === EJoiningStatus.ACCEPTED
          ? TEXT.JOINING_LETTER_ACCEPTED(joiningOn)
          : TEXT.OFFER_ACCEPTED(joiningOn)
      );
    default:
      return step(ENextStepTone.WAITING, TEXT.OFFERED);
  }
};

const testStep = (test: ICandidateTestSummaryDto | null): ICareerNextStep => {
  if (!test) {
    return step(ENextStepTone.WAITING, TEXT.SHORTLISTED);
  }
  const action = CAREER_TEST_STATUS_META[test.status].actionLabel;
  const testAction = action ? { label: action, testId: test.id } : null;
  switch (test.status) {
    case ECandidateTestStatus.SENT:
      return step(
        ENextStepTone.ACTION,
        TEXT.TEST_READY(test.questionCount, test.durationMinutes),
        { testAction }
      );
    case ECandidateTestStatus.IN_PROGRESS:
      return step(
        ENextStepTone.ACTION,
        TEXT.TEST_IN_PROGRESS(
          test.deadlineAt ? formatInterviewTime(test.deadlineAt) : null
        ),
        { testAction }
      );
    case ECandidateTestStatus.SUBMITTED:
      return step(ENextStepTone.WAITING, TEXT.TEST_SUBMITTED);
    case ECandidateTestStatus.FAILED:
      return step(ENextStepTone.WAITING, TEXT.TEST_FAILED);
    default:
      return step(ENextStepTone.GOOD, TEXT.TEST_PASSED);
  }
};

const interviewStep = (
  interviews: ICandidateInterviewDto[],
  now: number
): ICareerNextStep => {
  const round = latestRound(interviews);
  if (!round) {
    return step(ENextStepTone.WAITING, TEXT.NO_ROUND);
  }
  const n = round.roundNumber;
  switch (round.status) {
    case EInterviewStatus.SCHEDULED:
      if (new Date(round.scheduledAt).getTime() > now) {
        return step(
          ENextStepTone.ACTION,
          TEXT.ROUND_UPCOMING(formatInterviewTime(round.scheduledAt)),
          {
            detail: TEXT.ROUND_DETAILS(
              n,
              INTERVIEW_ROUND_LABELS[round.roundType],
              INTERVIEW_MODE_META[round.mode].label,
              round.interviewerName
            ),
            joinUrl: round.meetingLink,
          }
        );
      }
      return step(ENextStepTone.WAITING, TEXT.ROUND_WAITING(n));
    case EInterviewStatus.COMPLETED:
    case EInterviewStatus.ON_HOLD:
      return step(ENextStepTone.WAITING, TEXT.ROUND_WAITING(n));
    case EInterviewStatus.PASSED:
      return step(ENextStepTone.GOOD, TEXT.ROUND_PASSED(n));
    default:
      return step(ENextStepTone.WAITING, TEXT.ROUND_FAILED(n));
  }
};

/** What the candidate should do now, or who they are waiting for. */
export const toCandidateNextStep = (
  application: ICandidateApplicationDto,
  latestNote: ICareerActionNote | null,
  now: number = Date.now()
): ICareerNextStep => {
  switch (application.status) {
    case ECandidateApplicationStatus.APPLIED:
      return step(ENextStepTone.WAITING, TEXT.APPLIED);
    case ECandidateApplicationStatus.IN_REVIEW:
      return step(ENextStepTone.WAITING, TEXT.IN_REVIEW);
    case ECandidateApplicationStatus.SHORTLISTED:
      return isStageSkipped(application, ECareerSkipStage.TEST)
        ? step(ENextStepTone.WAITING, TEXT.TEST_SKIPPED)
        : testStep(liveTest(application.test));
    case ECandidateApplicationStatus.INTERVIEW:
      return isStageSkipped(application, ECareerSkipStage.INTERVIEW)
        ? step(ENextStepTone.WAITING, TEXT.INTERVIEWS_SKIPPED)
        : interviewStep(application.interviews, now);
    case ECandidateApplicationStatus.OFFERED:
      return offerStep(application.offer);
    case ECandidateApplicationStatus.HIRED:
      return step(ENextStepTone.GOOD, TEXT.HIRED);
    case ECandidateApplicationStatus.REJECTED:
      return step(ENextStepTone.CLOSED, TEXT.REJECTED, { note: latestNote });
    default:
      return step(ENextStepTone.CLOSED, TEXT.WITHDRAWN);
  }
};
