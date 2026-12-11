/** Who made a change in an application's history; matches the API. */
export enum EApplicationActorType {
  CANDIDATE = 'CANDIDATE',
  HR = 'HR',
  SYSTEM = 'SYSTEM',
}

/** What a history row records: a status change, or a step of an MCQ test, interview or offer; matches the API. */
export enum EApplicationHistoryKind {
  STATUS = 'STATUS',
  TEST_SENT = 'TEST_SENT',
  TEST_STARTED = 'TEST_STARTED',
  TEST_SUBMITTED = 'TEST_SUBMITTED',
  TEST_PASSED = 'TEST_PASSED',
  TEST_FAILED = 'TEST_FAILED',
  TEST_CANCELLED = 'TEST_CANCELLED',
  TEST_RESULT_CHANGED = 'TEST_RESULT_CHANGED',
  INTERVIEW_RESULT_CHANGED = 'INTERVIEW_RESULT_CHANGED',
  INTERVIEW_SCHEDULED = 'INTERVIEW_SCHEDULED',
  INTERVIEW_RESCHEDULED = 'INTERVIEW_RESCHEDULED',
  INTERVIEW_CANCELLED = 'INTERVIEW_CANCELLED',
  INTERVIEW_COMPLETED = 'INTERVIEW_COMPLETED',
  INTERVIEW_ON_HOLD = 'INTERVIEW_ON_HOLD',
  INTERVIEW_PASSED = 'INTERVIEW_PASSED',
  INTERVIEW_FAILED = 'INTERVIEW_FAILED',
  OFFER_SENT = 'OFFER_SENT',
  OFFER_REVISED = 'OFFER_REVISED',
  OFFER_COUNTERED = 'OFFER_COUNTERED',
  OFFER_KEPT = 'OFFER_KEPT',
  OFFER_ACCEPTED = 'OFFER_ACCEPTED',
  OFFER_DECLINED = 'OFFER_DECLINED',
  OFFER_WITHDRAWN = 'OFFER_WITHDRAWN',
  OFFER_AMENDED = 'OFFER_AMENDED',
  JOINING_LETTER_SENT = 'JOINING_LETTER_SENT',
  JOINING_LETTER_ACCEPTED = 'JOINING_LETTER_ACCEPTED',
  JOINING_LETTER_REISSUED = 'JOINING_LETTER_REISSUED',
  JOINED = 'JOINED',
  JOINING_CANCELLED = 'JOINING_CANCELLED',
  TEST_SKIPPED = 'TEST_SKIPPED',
  INTERVIEW_SKIPPED = 'INTERVIEW_SKIPPED',
}

/** Tabs in the test answers drawer. */
export enum EJobApplicationAnswerFilter {
  ALL = 'ALL',
  WRONG = 'WRONG',
  SKIPPED = 'SKIPPED',
  CORRECT = 'CORRECT',
}

/** A step of the pipeline column in the applications list. */
export enum EJobApplicationStepState {
  DONE = 'DONE',
  CURRENT = 'CURRENT',
  /** Waiting on HR, e.g. a submitted test. */
  WAITING = 'WAITING',
  FAILED = 'FAILED',
  /** The candidate withdrew here. */
  STOPPED = 'STOPPED',
  UPCOMING = 'UPCOMING',
}

/** What HR does to an interview round; picks the dialog. */
export enum EJobApplicationInterviewAction {
  SCHEDULE = 'SCHEDULE',
  RESCHEDULE = 'RESCHEDULE',
  CANCEL = 'CANCEL',
  FEEDBACK = 'FEEDBACK',
  PASS = 'PASS',
  FAIL = 'FAIL',
  HOLD = 'HOLD',
  /** Correct a pass or fail given by mistake. */
  CHANGE_RESULT = 'CHANGE_RESULT',
}

/** The tabs on HR's application page. */
export enum EJobApplicationDetailTab {
  PROFILE = 'PROFILE',
  TEST = 'TEST',
  INTERVIEWS = 'INTERVIEWS',
  OFFER = 'OFFER',
  JOINING = 'JOINING',
}

/** What HR does with the joining letter; picks the dialog or the gallery. */
export enum EJobApplicationJoiningAction {
  PREVIEW = 'PREVIEW',
  SEND = 'SEND',
  VIEW = 'VIEW',
  MARK_JOINED = 'MARK_JOINED',
}

/** What HR does to a job offer; picks the page or dialog. */
export enum EJobApplicationOfferAction {
  SEND = 'SEND',
  REVISE = 'REVISE',
  /** Reply to a counter-offer without changing the terms. */
  KEEP = 'KEEP',
  WITHDRAW = 'WITHDRAW',
  /** Change the terms of an accepted offer. */
  AMEND = 'AMEND',
}

/** Colour of a note on a test, interview or offer card. */
export enum EJobApplicationCardNoteTone {
  NEUTRAL = 'NEUTRAL',
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  DANGER = 'DANGER',
  /** Only HR sees it. */
  INTERNAL = 'INTERNAL',
}

/** How a stage card reads at a glance. */
export enum EJobApplicationStageTone {
  DONE = 'DONE',
  /** Someone else has to act. */
  WAITING = 'WAITING',
  /** HR has to act. */
  ACTION = 'ACTION',
  FAILED = 'FAILED',
  /** Cancelled or withdrawn. */
  CANCELLED = 'CANCELLED',
  /** Replaced by a newer version. */
  INFO = 'INFO',
  /** Nothing happened in it yet. */
  IDLE = 'IDLE',
}

/** A stage HR can skip; matches the API. */
export enum EJobApplicationSkipStage {
  TEST = 'TEST',
  INTERVIEW = 'INTERVIEW',
}
