/** Who made a change in an application's history; matches the API. */
export enum EApplicationActorType {
  CANDIDATE = 'CANDIDATE',
  HR = 'HR',
  SYSTEM = 'SYSTEM',
}

/** What a history row records: a status change, or a step of an MCQ test or interview; matches the API. */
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
  PROGRESS = 'PROGRESS',
  PROFILE = 'PROFILE',
}
