import { ENextStepTone } from '@features/recruitment-shared/types/application-journey.enum';
import { IJourneyClosedText } from '@features/recruitment-shared/types/application-journey.interface';

/** What the step a closed application stopped at says to the candidate. */
export const CAREER_JOURNEY_CLOSED_TEXT: IJourneyClosedText = {
  rejected: 'Not selected',
  withdrawn: 'You withdrew',
};

export const CAREER_NEXT_STEP_BADGES: Record<ENextStepTone, string> = {
  [ENextStepTone.ACTION]: 'Action needed',
  [ENextStepTone.WAITING]: 'Nothing to do now',
  [ENextStepTone.GOOD]: 'Good news',
  [ENextStepTone.CLOSED]: 'Closed',
};

/** "What now" on the candidate's application card. */
export const CAREER_NEXT_STEP_TEXT = {
  APPLIED: {
    title: 'Application received',
    message:
      'HR will look at your profile soon. You will see every update here.',
  },
  IN_REVIEW: {
    title: 'HR is reviewing your profile',
    message: 'You will see the next step here as soon as HR decides.',
  },
  SHORTLISTED: {
    title: 'You are shortlisted',
    message: 'HR will send you an online test. Interviews come after it.',
  },
  TEST_SKIPPED: {
    title: 'No test needed',
    message:
      'HR skipped the online test for you. Your interview comes next; you will see the date and time here.',
  },
  INTERVIEWS_SKIPPED: {
    title: 'No interview needed',
    message:
      'HR skipped the interviews for you. Your offer is being prepared; you will see it here.',
  },
  TEST_READY: (questions: number, minutes: number) => ({
    title: 'Take your online test',
    message: `${questions} questions, ${minutes} minutes. The timer starts only when you press Start, so begin when you are ready.`,
  }),
  TEST_IN_PROGRESS: (deadline: string | null) => ({
    title: 'Finish your online test',
    message: deadline
      ? `Submit before ${deadline}. It is submitted on its own when the time runs out.`
      : 'It is submitted on its own when the time runs out.',
  }),
  TEST_SUBMITTED: {
    title: 'Test submitted',
    message: 'HR will check it and share the result here.',
  },
  TEST_PASSED: {
    title: 'You cleared the test',
    message:
      'HR will schedule your interview. You will see the date and time here.',
  },
  TEST_FAILED: {
    title: 'You did not clear the test',
    message: 'HR will update this application.',
  },
  ROUND_UPCOMING: (when: string) => ({
    title: `Interview on ${when}`,
    message: '',
  }),
  /** "Round 1 · Technical · Video call with Asha Verma" */
  ROUND_DETAILS: (round: number, type: string, mode: string, who: string) =>
    `Round ${round} · ${type} · ${mode} with ${who}`,
  ROUND_WAITING: (round: number) => ({
    title: `Round ${round} done, result pending`,
    message: 'HR will share the result here.',
  }),
  ROUND_PASSED: (round: number) => ({
    title: `You cleared round ${round}`,
    message: 'HR will tell you the next step here.',
  }),
  ROUND_FAILED: (round: number) => ({
    title: `You did not clear round ${round}`,
    message: 'HR will update this application.',
  }),
  NO_ROUND: {
    title: 'Your interview is being arranged',
    message: 'You will see the date and time here once it is scheduled.',
  },
  OFFERED: {
    title: 'Your offer is being prepared',
    message: 'You will see it here as soon as HR sends it.',
  },
  OFFER_READY: (
    designation: string,
    gross: string,
    joiningOn: string,
    replyBy: string
  ) => ({
    title: 'You have a job offer!',
    message: `${designation} · ${gross} a month (gross) · joining on ${joiningOn}. Read the offer letter and salary breakup below, then reply by ${replyBy}.`,
  }),
  OFFER_COUNTERED: {
    title: 'Your request was sent to HR',
    message: 'HR will send a revised offer letter or reply to you here.',
  },
  OFFER_ACCEPTED: (joiningOn: string) => ({
    title: 'You accepted the offer',
    message: `Joining on ${joiningOn}. HR will release your appointment letter here on that day.`,
  }),
  JOINING_LETTER_READY: (joiningOn: string) => ({
    title: 'Your appointment letter is ready',
    message: `Read the letter and the company policies on the card below, then accept it here. Joining on ${joiningOn}.`,
  }),
  JOINING_LETTER_ACCEPTED: (joiningOn: string) => ({
    title: 'Appointment letter accepted',
    message: `Joining on ${joiningOn}. HR confirms your joining once you report.`,
  }),
  OFFER_EXPIRED: {
    title: 'Your offer has expired',
    message: 'The reply date has passed. HR may send you a new offer.',
  },
  HIRED: {
    title: 'Welcome aboard!',
    message: 'You have joined the team.',
  },
  REJECTED: {
    title: 'Not selected this time',
    message:
      'Thank you for applying. Your profile stays ready for other roles.',
  },
  WITHDRAWN: {
    title: 'You withdrew this application',
    message: '',
  },
  JOIN: 'Join the meeting',
} as const;
