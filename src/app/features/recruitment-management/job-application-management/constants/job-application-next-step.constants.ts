import { ECandidateApplicationStatus } from '@features/recruitment-shared/types/candidate-application.enum';
import { ENextStepTone } from '@features/recruitment-shared/types/application-journey.enum';
import { IJourneyClosedText } from '@features/recruitment-shared/types/application-journey.interface';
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
    title: 'Shortlisted: send the MCQ test',
    message:
      'Open MCQ test below and send it, or skip it. Interviews open once the test is passed or skipped.',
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
    message: 'Open Interviews below and schedule it.',
  },
  TEST_SKIPPED: (by: string) => ({
    title: 'MCQ test skipped: schedule the first interview',
    message: `Skipped by ${by}. Open Interviews below and schedule it, or skip interviews too.`,
  }),
  INTERVIEWS_SKIPPED: (by: string) => ({
    title: 'Interviews skipped: send the offer',
    message: `Skipped by ${by}. Open Offer below and send it.`,
  }),
  NO_ROUND: {
    title: 'No interview scheduled',
    message: 'Open Interviews below and schedule the next round.',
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
    message: 'Open Offer below to send it, or schedule another round.',
  }),
  ROUND_FAILED: (round: string) => ({
    title: `${round} failed`,
    message:
      'Reject the application, or schedule another round if you want to give one more chance.',
  }),
  OFFERED: {
    title: 'Offer made',
    message: 'Open Offer below to see where it stands.',
  },
  OFFER_SENT: (version: number, replyBy: string) => ({
    title:
      version > 1
        ? `Revised offer sent (version ${version}), waiting for the candidate`
        : 'Offer sent, waiting for the candidate',
    message: `They can accept, decline or ask for changes until ${replyBy}.`,
  }),
  OFFER_COUNTERED: (asks: string | null) => ({
    title: 'The candidate asked for changes',
    message: `${asks ? `They asked for: ${asks}. ` : 'Read their message. '}Send a revised offer letter, keep it as it is with a reply, or withdraw it.`,
  }),
  OFFER_EXPIRED: (replyBy: string) => ({
    title: 'The offer expired without a reply',
    message: `It was valid till ${replyBy}. Send a revised offer with a new date, or withdraw it.`,
  }),
  OFFER_ACCEPTED: (joiningOn: string) => ({
    title: 'Offer accepted',
    message: `The candidate joins on ${joiningOn}. Joining formalities come next.`,
  }),
  HIRED: {
    title: 'Hired',
    message: 'The candidate has joined. Nothing more to do here.',
  },
  JOINING_SEND: (joiningOn: string) => ({
    title: 'Joining day: release the appointment letter',
    message: `The candidate joins on ${joiningOn}. Open Joining below, preview the appointment letter and release it.`,
  }),
  JOINING_WAIT_DAY: (joiningOn: string) => ({
    title: 'Offer accepted: appointment letter on the joining day',
    message: `The candidate joins on ${joiningOn}. Release the appointment letter that day; you can preview it now.`,
  }),
  JOINING_SENT: (joiningOn: string) => ({
    title: 'Appointment letter released, waiting for the candidate',
    message: `They read and accept it on their careers page. Joining on ${joiningOn}.`,
  }),
  JOINING_ACCEPTED: (joiningOn: string) => ({
    title: 'Appointment letter accepted',
    message: `The candidate joins on ${joiningOn}. Mark the joining once they report.`,
  }),
  JOINING_DUE: (joiningOn: string) => ({
    title: 'Joining day: mark the joining',
    message: `The candidate was to join on ${joiningOn}. Once they report, mark them as joined to create the employee.`,
  }),
  /** "Round 2 (Technical)" */
  ROUND: (n: number, type: string) => `Round ${n} (${type})`,
  SCORE: (score: number, total: number, pass: number) =>
    `Score ${score} / ${total}, pass mark ${pass}`,
} as const;

/** The stage an application opens on: the one it is at. */
export const JOB_APPLICATION_DEFAULT_TAB: Record<
  ECandidateApplicationStatus,
  EJobApplicationDetailTab
> = {
  [ECandidateApplicationStatus.APPLIED]: EJobApplicationDetailTab.PROFILE,
  [ECandidateApplicationStatus.IN_REVIEW]: EJobApplicationDetailTab.PROFILE,
  [ECandidateApplicationStatus.SHORTLISTED]: EJobApplicationDetailTab.TEST,
  [ECandidateApplicationStatus.INTERVIEW]: EJobApplicationDetailTab.INTERVIEWS,
  [ECandidateApplicationStatus.OFFERED]: EJobApplicationDetailTab.OFFER,
  [ECandidateApplicationStatus.HIRED]: EJobApplicationDetailTab.JOINING,
  [ECandidateApplicationStatus.REJECTED]: EJobApplicationDetailTab.PROFILE,
  [ECandidateApplicationStatus.WITHDRAWN]: EJobApplicationDetailTab.PROFILE,
};

/** What the candidate sent, then one card per stage; the history sits beside them. */
export const JOB_APPLICATION_DETAIL_TABS: Record<
  EJobApplicationDetailTab,
  IJobApplicationDetailTab
> = {
  [EJobApplicationDetailTab.TEST]: {
    id: EJobApplicationDetailTab.TEST,
    label: 'MCQ Test',
    icon: 'pi pi-list-check',
  },
  [EJobApplicationDetailTab.INTERVIEWS]: {
    id: EJobApplicationDetailTab.INTERVIEWS,
    label: 'Interviews',
    icon: 'pi pi-users',
  },
  [EJobApplicationDetailTab.OFFER]: {
    id: EJobApplicationDetailTab.OFFER,
    label: 'Offer',
    icon: 'pi pi-briefcase',
  },
  [EJobApplicationDetailTab.JOINING]: {
    id: EJobApplicationDetailTab.JOINING,
    label: 'Joining',
    icon: 'pi pi-user-plus',
  },
  [EJobApplicationDetailTab.PROFILE]: {
    id: EJobApplicationDetailTab.PROFILE,
    label: 'Profile',
    icon: 'pi pi-id-card',
  },
};
