import { ENextStepTone } from '@features/career-portal/types/application-journey.enum';
import { IJourneyClosedText } from '@features/career-portal/types/application-journey.interface';
import { EJobApplicationDetailTab } from '../types/job-application.enum';
import { IJobApplicationDetailTab } from '../types/job-application.interface';

/** What the step a closed application stopped at says on HR's screen. */
export const JOB_APPLICATION_JOURNEY_CLOSED_TEXT: IJourneyClosedText = {
  rejected: 'Rejected here',
  withdrawn: 'Withdrawn here',
};

/** The badge of the "what now" box, by who has to act. */
export const JOB_APPLICATION_NEXT_STEP_BADGES: Record<ENextStepTone, string> = {
  [ENextStepTone.ACTION]: 'Your move',
  [ENextStepTone.WAITING]: 'Waiting',
  [ENextStepTone.GOOD]: 'Done',
  [ENextStepTone.CLOSED]: 'Closed',
};

/** "What now" on HR's application page: a title and what to do. */
export const JOB_APPLICATION_NEXT_STEP_TEXT = {
  APPLIED: {
    title: 'New application',
    message:
      'Read the profile, then start the review, shortlist or reject using the buttons at the top.',
  },
  IN_REVIEW: {
    title: 'Under review',
    message: 'Decide: shortlist the candidate, or reject with a reason.',
  },
  SHORTLISTED: {
    title: 'Shortlisted: choose the next step',
    message:
      'Send an MCQ test from the Progress tab, or schedule the first interview directly.',
  },
  TEST_SENT: (n: number, sentOn: string) => ({
    title: `Test ${n} sent, waiting for the candidate`,
    message: `Sent on ${sentOn}. The candidate has not started it yet.`,
  }),
  TEST_IN_PROGRESS: (n: number, deadline: string | null) => ({
    title: `The candidate is taking Test ${n}`,
    message: deadline
      ? `It closes on its own at ${deadline}.`
      : 'It closes on its own when the time runs out.',
  }),
  TEST_SUBMITTED: (n: number, score: string) => ({
    title: `Test ${n} submitted: decide the result`,
    message: `${score}. Check the answers, then Pass or Fail it.`,
  }),
  TEST_FAILED: (n: number) => ({
    title: `The candidate failed Test ${n}`,
    message:
      'Send a retest, change the result if it was a mistake, or reject the application.',
  }),
  TEST_PASSED: {
    title: 'Test passed: schedule the first interview',
    message: 'Use Schedule Interview in the Interviews section.',
  },
  NO_ROUND: {
    title: 'No interview scheduled',
    message: 'Schedule the next round in the Interviews section.',
  },
  ROUND_UPCOMING: (round: string, when: string, who: string) => ({
    title: `${round} on ${when}`,
    message: `With ${who}. After it is held, add the feedback and the result.`,
  }),
  ROUND_OVERDUE: (round: string, when: string) => ({
    title: `${round} was due on ${when}`,
    message:
      'If it happened, add the feedback. If not, reschedule or cancel it.',
  }),
  ROUND_HELD: (round: string) => ({
    title: `${round} held: give the result`,
    message: 'Pass, fail, or put it on hold.',
  }),
  ROUND_ON_HOLD: (round: string) => ({
    title: `${round} is on hold`,
    message: 'Give the final result when you decide.',
  }),
  ROUND_PASSED: (round: string) => ({
    title: `${round} passed`,
    message: 'Schedule the next round, or move the application to Offer.',
  }),
  ROUND_FAILED: (round: string) => ({
    title: `${round} failed`,
    message:
      'Reject the application, or schedule another round if you want to give one more chance.',
  }),
  OFFERED: {
    title: 'Offer made',
    message:
      'Mark the candidate Hired when they join. If they decline, reject with the reason.',
  },
  HIRED: {
    title: 'Hired',
    message: 'The candidate has joined. Nothing more to do here.',
  },
  /** "Round 2 (Technical)" */
  ROUND: (n: number, type: string) => `Round ${n} (${type})`,
  SCORE: (score: number, total: number, pass: number) =>
    `Score ${score} / ${total}, pass mark ${pass}`,
} as const;

/** Progress first: where it stands. Profile: what the candidate sent. */
export const JOB_APPLICATION_DETAIL_TABS: IJobApplicationDetailTab[] = [
  {
    id: EJobApplicationDetailTab.PROGRESS,
    label: 'Progress',
    icon: 'pi pi-sitemap',
  },
  {
    id: EJobApplicationDetailTab.PROFILE,
    label: 'Profile & files',
    icon: 'pi pi-id-card',
  },
];
