/** Who made a change in an application's history; matches the API. */
export enum EApplicationActorType {
  CANDIDATE = 'CANDIDATE',
  HR = 'HR',
  SYSTEM = 'SYSTEM',
}

/** What a history row records: a status change, or a step of an MCQ test; matches the API. */
export enum EApplicationHistoryKind {
  STATUS = 'STATUS',
  TEST_SENT = 'TEST_SENT',
  TEST_STARTED = 'TEST_STARTED',
  TEST_SUBMITTED = 'TEST_SUBMITTED',
  TEST_PASSED = 'TEST_PASSED',
  TEST_FAILED = 'TEST_FAILED',
  TEST_CANCELLED = 'TEST_CANCELLED',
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
