import { ECandidateApplicationStatus } from '@features/recruitment-shared/types/candidate-application.enum';
import { ECandidateTestStatus } from '@features/recruitment-shared/types/candidate-test.enum';
import { EInterviewStatus } from '@features/recruitment-shared/types/candidate-interview.enum';
import { formatInterviewTime } from '@features/recruitment-shared/utils/candidate-interview.util';
import {
  JOB_APPLICATION_OPEN_TEST_STATUSES,
  JOB_APPLICATION_SKIP_CARD,
  JOB_APPLICATION_SKIPPABLE_INTERVIEW_STATUSES,
} from '../constants';
import { EJobApplicationSkipStage } from '../types/job-application.enum';
import { IJobApplicationSkipDto } from '../types/job-application.dto';
import {
  IJobApplicationSkipCard,
  IJobApplicationStageEntry,
} from '../types/job-application.interface';
import { IJobApplicationTestDto } from '../types/job-application-test.dto';
import { IJobApplicationInterviewDto } from '../types/job-application-interview.dto';
import { canScheduleNextRound } from './job-application-interview.util';
import { hasPassedTest } from './job-application-test.util';
import { toCardNote } from '@features/recruitment-shared/utils/job-application-card.util';

const time = (value: string): number => new Date(value).getTime();

/** Skips come newest first. */
const latestSkip = (
  skips: IJobApplicationSkipDto[],
  stage: EJobApplicationSkipStage
): IJobApplicationSkipDto | null =>
  skips.find(skip => skip.stage === stage) ?? null;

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

/** The test skip still in force: made after the latest test was sent (or before any). Same as the API. */
export const activeTestSkip = (
  skips: IJobApplicationSkipDto[],
  tests: IJobApplicationTestDto[]
): IJobApplicationSkipDto | null => {
  const skip = latestSkip(skips, EJobApplicationSkipStage.TEST);
  const test = latestTest(tests);
  return skip && (!test || time(skip.at) > time(test.sentAt)) ? skip : null;
};

/** The interview skip still in force: made after the latest round (or before any). Same as the API. */
export const activeInterviewSkip = (
  skips: IJobApplicationSkipDto[],
  interviews: IJobApplicationInterviewDto[]
): IJobApplicationSkipDto | null => {
  const skip = latestSkip(skips, EJobApplicationSkipStage.INTERVIEW);
  const round = latestRound(interviews);
  return skip && (!round || time(skip.at) > time(round.createdAt))
    ? skip
    : null;
};

/** The latest test was failed and HR has not skipped the test since. */
export const isTestFailureBlocking = (
  tests: IJobApplicationTestDto[],
  skips: IJobApplicationSkipDto[]
): boolean => {
  const test = latestTest(tests);
  if (test?.status !== ECandidateTestStatus.FAILED) {
    return false;
  }
  const skip = latestSkip(skips, EJobApplicationSkipStage.TEST);
  return !skip || time(skip.at) <= time(test.decidedAt ?? test.sentAt);
};

/** Shortlisted, no test open or passed, and not skipped already. */
export const canSkipTest = (
  status: ECandidateApplicationStatus,
  tests: IJobApplicationTestDto[],
  skips: IJobApplicationSkipDto[]
): boolean =>
  status === ECandidateApplicationStatus.SHORTLISTED &&
  !tests.some(test =>
    JOB_APPLICATION_OPEN_TEST_STATUSES.includes(test.status)
  ) &&
  !hasPassedTest(tests) &&
  !activeTestSkip(skips, tests);

/**
 * MCQ first: the test was passed or skipped. Rounds already held (older applications) count too,
 * so nothing that was in progress gets stuck.
 */
export const isTestStageCleared = (
  tests: IJobApplicationTestDto[],
  interviews: IJobApplicationInterviewDto[],
  skips: IJobApplicationSkipDto[]
): boolean =>
  hasPassedTest(tests) ||
  !!activeTestSkip(skips, tests) ||
  interviews.length > 0;

/** Shortlisted or in interview, the test cleared, no test or round open, and not skipped already. */
export const canSkipInterviews = (
  status: ECandidateApplicationStatus,
  tests: IJobApplicationTestDto[],
  interviews: IJobApplicationInterviewDto[],
  skips: IJobApplicationSkipDto[]
): boolean =>
  JOB_APPLICATION_SKIPPABLE_INTERVIEW_STATUSES.includes(status) &&
  (status !== ECandidateApplicationStatus.SHORTLISTED ||
    isTestStageCleared(tests, interviews, skips)) &&
  !tests.some(test =>
    JOB_APPLICATION_OPEN_TEST_STATUSES.includes(test.status)
  ) &&
  !isTestFailureBlocking(tests, skips) &&
  canScheduleNextRound(interviews) &&
  !activeInterviewSkip(skips, interviews);

/** Every skip of one stage as a card; only the one still in force is not greyed out. */
export const toSkipCards = (
  skips: IJobApplicationSkipDto[],
  stage: EJobApplicationSkipStage,
  active: IJobApplicationSkipDto | null
): IJobApplicationSkipCard[] =>
  skips
    .filter(skip => skip.stage === stage)
    .map(skip => toSkipCard(skip, skip === active));

/** Tests or rounds and skips in one list, newest first. Items come newest first. */
export const mergeWithSkips = <T extends { id: string }>(
  items: T[],
  atOf: (item: T) => string,
  skips: IJobApplicationSkipCard[]
): IJobApplicationStageEntry<T>[] =>
  [
    ...items.map(item => ({
      key: item.id,
      at: time(atOf(item)),
      item,
      skip: null,
    })),
    ...skips.map(skip => ({
      key: skip.id,
      at: time(skip.at),
      item: null,
      skip,
    })),
  ]
    .sort((a, b) => b.at - a.at)
    .map(({ key, item, skip }) => ({ key, item, skip }));

/** The card for a skipped stage: the reason as a note, with who and when. */
export const toSkipCard = (
  skip: IJobApplicationSkipDto,
  isActive: boolean
): IJobApplicationSkipCard => ({
  id: skip.id,
  at: skip.at,
  isActive,
  title: JOB_APPLICATION_SKIP_CARD.TITLE[skip.stage],
  statusLabel: isActive
    ? JOB_APPLICATION_SKIP_CARD.STATUS
    : JOB_APPLICATION_SKIP_CARD.STATUS_EARLIER,
  statusTone: JOB_APPLICATION_SKIP_CARD.TONE,
  notes: [
    toCardNote({
      label: JOB_APPLICATION_SKIP_CARD.NOTE_LABEL,
      text: skip.reason,
      byName: skip.byName,
      at: formatInterviewTime(skip.at),
      tone: JOB_APPLICATION_SKIP_CARD.NOTE_TONE,
    }),
  ],
});
