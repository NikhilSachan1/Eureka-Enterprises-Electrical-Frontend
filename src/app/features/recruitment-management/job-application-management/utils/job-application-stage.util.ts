import { ECandidateApplicationStatus } from '@features/recruitment-shared/types/candidate-application.enum';
import { ECandidateTestStatus } from '@features/recruitment-shared/types/candidate-test.enum';
import { EInterviewStatus } from '@features/recruitment-shared/types/candidate-interview.enum';
import { EOfferStatus } from '@features/recruitment-shared/types/candidate-offer.enum';
import { INextStep } from '@features/recruitment-shared/types/application-journey.interface';
import { INTERVIEW_ROUND_LABELS } from '@features/recruitment-shared/constants/interview.constants';
import { OFFER_EXPIRED_META } from '@features/recruitment-shared/constants/offer.constants';
import { formatInterviewTime } from '@features/recruitment-shared/utils/candidate-interview.util';
import {
  formatMoney,
  formatOfferDay,
} from '@features/recruitment-shared/utils/candidate-offer.util';
import {
  JOB_APPLICATION_DEFAULT_TAB,
  JOB_APPLICATION_DETAIL_TABS,
  JOB_APPLICATION_NEXT_STEP_TEXT,
} from '../constants/job-application-next-step.constants';
import {
  JOB_APPLICATION_NOW_FACT_LABELS,
  JOB_APPLICATION_OFFER_STAGE_TONE,
  JOB_APPLICATION_OFFER_STATUS_LABEL,
  JOB_APPLICATION_ROUND_STAGE,
  JOB_APPLICATION_STAGE_TEXT,
  JOB_APPLICATION_TEST_STAGE,
} from '../constants/job-application-stage.constants';
import { EJobApplicationDetailTab } from '../types/job-application.enum';
import { EJobApplicationStageTone } from '@features/recruitment-shared/types/recruitment-card.enum';
import {
  IJobApplicationDetailView,
  IJobApplicationNowFact,
  IJobApplicationNowView,
  IJobApplicationStageSource,
  IJobApplicationStageTile,
} from '../types/job-application.interface';
import { IJobApplicationTestDto } from '../types/job-application-test.dto';
import { IJobApplicationInterviewDto } from '../types/job-application-interview.dto';
import { IJobApplicationOfferDto } from '../types/job-application-offer.dto';
import { IJobApplicationSkipDto } from '../types/job-application.dto';
import {
  activeInterviewSkip,
  activeTestSkip,
} from './job-application-skip.util';
import { joiningStatusMeta } from './job-application-joining.util';

const TEXT = JOB_APPLICATION_STAGE_TEXT;
const FACT = JOB_APPLICATION_NOW_FACT_LABELS;
const TABS = JOB_APPLICATION_DETAIL_TABS;

const dayLabel = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const latestTestIndex = (tests: IJobApplicationTestDto[]): number =>
  tests.findIndex(test => test.status !== ECandidateTestStatus.CANCELLED);

const liveRounds = (
  interviews: IJobApplicationInterviewDto[]
): IJobApplicationInterviewDto[] =>
  interviews.filter(round => round.status !== EInterviewStatus.CANCELLED);

const roundName = (round: IJobApplicationInterviewDto): string =>
  JOB_APPLICATION_NEXT_STEP_TEXT.ROUND(
    round.roundNumber,
    INTERVIEW_ROUND_LABELS[round.roundType]
  );

const offerStatus = (offer: IJobApplicationOfferDto): string =>
  offer.isExpired
    ? OFFER_EXPIRED_META.label
    : JOB_APPLICATION_OFFER_STATUS_LABEL[offer.status];

const isBeforeShortlist = (status: ECandidateApplicationStatus): boolean =>
  status === ECandidateApplicationStatus.APPLIED ||
  status === ECandidateApplicationStatus.IN_REVIEW;

/** A skipped stage's card: who skipped it and when. */
const skippedTile = (
  base: Pick<IJobApplicationStageTile, 'id' | 'label' | 'icon' | 'isReached'>,
  skip: IJobApplicationSkipDto
): IJobApplicationStageTile => ({
  ...base,
  value: TEXT.EMPTY,
  caption: TEXT.BY(
    TEXT.SKIPPED_ON(dayLabel.format(new Date(skip.at))),
    skip.byName
  ),
  status: TEXT.SKIPPED,
  tone: EJobApplicationStageTone.INFO,
});

const profileTile = (
  detail: IJobApplicationDetailView,
  isReached: boolean
): IJobApplicationStageTile => {
  const toReview = isBeforeShortlist(detail.status);
  return {
    ...TABS[EJobApplicationDetailTab.PROFILE],
    value: TEXT.FILES(detail.documents.length),
    caption: TEXT.APPLIED_ON(detail.appliedAt),
    status: toReview ? TEXT.PROFILE_TO_REVIEW : TEXT.PROFILE_REVIEWED,
    tone: toReview
      ? EJobApplicationStageTone.ACTION
      : EJobApplicationStageTone.DONE,
    isReached,
  };
};

const testTile = (
  source: IJobApplicationStageSource,
  isReached: boolean
): IJobApplicationStageTile => {
  const base = { ...TABS[EJobApplicationDetailTab.TEST], isReached };
  const skip = activeTestSkip(source.detail.skips, source.tests);
  if (skip) {
    return skippedTile(base, skip);
  }
  const index = latestTestIndex(source.tests);
  const test = source.tests[index];
  const view = source.testViews[index];
  if (!test || !view) {
    return {
      ...base,
      value: TEXT.EMPTY,
      caption: TEXT.NO_TEST,
      status: isReached ? TEXT.NO_TEST : TEXT.NOT_REACHED,
      tone: EJobApplicationStageTone.IDLE,
    };
  }
  return {
    ...base,
    value: view.scorePercent === null ? TEXT.EMPTY : `${view.scorePercent}%`,
    caption: view.scoreLabel
      ? TEXT.BY(view.scoreLabel, test.decidedByName)
      : TEXT.BY(
          TEXT.TEST_SENT_ON(dayLabel.format(new Date(test.sentAt))),
          test.sentByName
        ),
    status: view.statusLabel,
    tone: JOB_APPLICATION_TEST_STAGE[test.status].tone,
  };
};

const interviewTile = (
  interviews: IJobApplicationInterviewDto[],
  skips: IJobApplicationSkipDto[],
  isReached: boolean
): IJobApplicationStageTile => {
  const base = { ...TABS[EJobApplicationDetailTab.INTERVIEWS], isReached };
  const skip = activeInterviewSkip(skips, interviews);
  if (skip) {
    return skippedTile(base, skip);
  }
  const rounds = liveRounds(interviews);
  const latest = rounds.at(-1);
  if (!latest) {
    return {
      ...base,
      value: TEXT.EMPTY,
      caption: TEXT.NO_ROUND,
      status: isReached ? TEXT.NO_ROUND : TEXT.NOT_REACHED,
      tone: EJobApplicationStageTone.IDLE,
    };
  }
  const passed = rounds.filter(
    round => round.status === EInterviewStatus.PASSED
  ).length;
  const stage = JOB_APPLICATION_ROUND_STAGE[latest.status];
  return {
    ...base,
    value: TEXT.ROUNDS(passed, rounds.length),
    caption: TEXT.ROUND_WITH(roundName(latest), latest.interviewerName),
    status: stage.label,
    tone: stage.tone,
  };
};

const offerTile = (
  offers: IJobApplicationOfferDto[],
  isReached: boolean
): IJobApplicationStageTile => {
  const base = { ...TABS[EJobApplicationDetailTab.OFFER], isReached };
  const [offer] = offers;
  if (!offer) {
    return {
      ...base,
      value: TEXT.EMPTY,
      caption: TEXT.NO_OFFER,
      status: isReached ? TEXT.NO_OFFER : TEXT.NOT_REACHED,
      tone: EJobApplicationStageTone.IDLE,
    };
  }
  return {
    ...base,
    value: TEXT.PER_MONTH(formatMoney(offer.salary.grossSalary)),
    caption: TEXT.OFFER_CAPTION(offer.version, offer.sentByName),
    status: offerStatus(offer),
    tone:
      offer.isExpired && offer.status === EOfferStatus.SENT
        ? EJobApplicationStageTone.ACTION
        : JOB_APPLICATION_OFFER_STAGE_TONE[offer.status],
  };
};

const joiningTile = (
  source: IJobApplicationStageSource,
  isReached: boolean
): IJobApplicationStageTile => {
  const base = { ...TABS[EJobApplicationDetailTab.JOINING], isReached };
  const panel = source.joining;
  const letter = panel?.joining;
  if (!panel || !letter) {
    const canSend = !!panel?.canSend;
    return {
      ...base,
      value: TEXT.EMPTY,
      caption: panel?.joiningDate
        ? TEXT.JOINS_ON(formatOfferDay(panel.joiningDate))
        : TEXT.NO_LETTER,
      status: canSend
        ? TEXT.LETTER_TO_SEND
        : isReached
          ? TEXT.NO_LETTER
          : TEXT.NOT_REACHED,
      tone: canSend
        ? EJobApplicationStageTone.ACTION
        : EJobApplicationStageTone.IDLE,
    };
  }
  const meta = joiningStatusMeta(panel, letter);
  const day = (at: string): string => dayLabel.format(new Date(at));
  const caption = letter.joinedAt
    ? TEXT.JOINED_ON(day(letter.joinedAt))
    : letter.acceptedAt
      ? TEXT.LETTER_ACCEPTED(day(letter.acceptedAt))
      : TEXT.LETTER_SENT(day(letter.issuedAt), letter.sentByName);
  return {
    ...base,
    value: letter.employeeId ?? formatOfferDay(letter.joiningDate),
    caption,
    status: meta.label,
    tone: meta.tone,
  };
};

/** Profile, MCQ test, Interviews, Offer and Joining, each with where it stands. */
export const toJobApplicationStageTiles = (
  source: IJobApplicationStageSource,
  reached: Set<EJobApplicationDetailTab>
): IJobApplicationStageTile[] => [
  profileTile(source.detail, true),
  testTile(source, reached.has(EJobApplicationDetailTab.TEST)),
  interviewTile(
    source.interviews,
    source.detail.skips,
    reached.has(EJobApplicationDetailTab.INTERVIEWS)
  ),
  offerTile(source.offers, reached.has(EJobApplicationDetailTab.OFFER)),
  joiningTile(source, reached.has(EJobApplicationDetailTab.JOINING)),
];

const joiningFacts = (
  source: IJobApplicationStageSource
): IJobApplicationNowFact[] => {
  const panel = source.joining;
  const letter = panel?.joining;
  const facts: IJobApplicationNowFact[] = [];
  if (panel?.joiningDate) {
    facts.push({
      label: FACT.JOINING,
      value: formatOfferDay(panel.joiningDate),
    });
  }
  if (letter) {
    facts.push(
      { label: FACT.LETTER, value: joiningStatusMeta(panel, letter).label },
      { label: FACT.REFERENCE, value: letter.refNumber }
    );
  }
  const code = letter?.employeeId ?? panel?.nextEmployeeId;
  if (code) {
    facts.push({ label: FACT.EMPLOYEE_CODE, value: code });
  }
  return facts;
};

/** The stage to act in: the joining once the offer is accepted. */
const nowStage = (
  source: IJobApplicationStageSource
): EJobApplicationDetailTab => {
  const { status } = source.detail;
  const [offer] = source.offers;
  return status === ECandidateApplicationStatus.OFFERED &&
    offer?.status === EOfferStatus.ACCEPTED
    ? EJobApplicationDetailTab.JOINING
    : JOB_APPLICATION_DEFAULT_TAB[status];
};

const profileFacts = (
  detail: IJobApplicationDetailView
): IJobApplicationNowFact[] => [
  { label: FACT.APPLIED_ON, value: detail.appliedAt },
  { label: FACT.FILES, value: TEXT.FILES(detail.documents.length) },
  { label: FACT.JOB, value: detail.jobTitle },
];

const skipFacts = (skip: IJobApplicationSkipDto): IJobApplicationNowFact[] => [
  { label: FACT.SKIPPED_BY, value: skip.byName },
  { label: FACT.SKIPPED_ON, value: dayLabel.format(new Date(skip.at)) },
  { label: FACT.REASON, value: skip.reason },
];

const testFacts = (
  source: IJobApplicationStageSource
): IJobApplicationNowFact[] => {
  const skip = activeTestSkip(source.detail.skips, source.tests);
  if (skip) {
    return skipFacts(skip);
  }
  const index = latestTestIndex(source.tests);
  const test = source.tests[index];
  const view = source.testViews[index];
  if (!test || !view) {
    return profileFacts(source.detail);
  }
  return [
    { label: FACT.TEST, value: view.statusLabel },
    {
      label: FACT.SCORE,
      value: view.scoreLabel
        ? `${view.scoreLabel} (${view.scorePercent}%)`
        : TEXT.EMPTY,
    },
    { label: FACT.PASS_MARKS, value: view.passMarksLabel },
  ];
};

const interviewFacts = (
  interviews: IJobApplicationInterviewDto[],
  skips: IJobApplicationSkipDto[]
): IJobApplicationNowFact[] => {
  const skip = activeInterviewSkip(skips, interviews);
  if (skip) {
    return skipFacts(skip);
  }
  const latest = liveRounds(interviews).at(-1);
  return latest
    ? [
        { label: FACT.ROUND, value: roundName(latest) },
        { label: FACT.WHEN, value: formatInterviewTime(latest.scheduledAt) },
        { label: FACT.INTERVIEWER, value: latest.interviewerName },
      ]
    : [];
};

const offerFacts = (
  offers: IJobApplicationOfferDto[]
): IJobApplicationNowFact[] => {
  const [offer] = offers;
  if (!offer) {
    return [];
  }
  const facts: IJobApplicationNowFact[] = [
    {
      label: FACT.OFFERED,
      value: TEXT.PER_MONTH(formatMoney(offer.salary.grossSalary)),
    },
  ];
  const askedGross = offer.counter?.expectedGross;
  if (
    offer.status === EOfferStatus.COUNTERED &&
    askedGross !== null &&
    askedGross !== undefined
  ) {
    facts.push({
      label: FACT.ASKED,
      value: TEXT.PER_MONTH(formatMoney(askedGross)),
    });
  }
  facts.push({ label: FACT.JOINING, value: formatOfferDay(offer.joiningDate) });
  if (offer.status === EOfferStatus.SENT) {
    facts.push({
      label: FACT.REPLY_BY,
      value: formatOfferDay(offer.validUntil),
    });
  }
  return facts;
};

/** The "right now" card: the next step, the figures behind it, and the stage to act in. */
export const toJobApplicationNowView = (
  step: INextStep,
  source: IJobApplicationStageSource
): IJobApplicationNowView => {
  const stage = nowStage(source);
  const factsByStage: Record<
    EJobApplicationDetailTab,
    () => IJobApplicationNowFact[]
  > = {
    [EJobApplicationDetailTab.PROFILE]: () => profileFacts(source.detail),
    [EJobApplicationDetailTab.TEST]: () => testFacts(source),
    [EJobApplicationDetailTab.INTERVIEWS]: () =>
      interviewFacts(source.interviews, source.detail.skips),
    [EJobApplicationDetailTab.OFFER]: () => offerFacts(source.offers),
    [EJobApplicationDetailTab.JOINING]: () => joiningFacts(source),
  };
  return { step, facts: factsByStage[stage](), stage };
};
