/** Where a recruitment MCQ test stands; matches the API. */

export enum ECandidateTestStatus {
  SENT = 'SENT',
  IN_PROGRESS = 'IN_PROGRESS',
  SUBMITTED = 'SUBMITTED',
  PASSED = 'PASSED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

/** Why a test was submitted for the candidate; matches the API. */
export enum ECandidateAutoSubmitReason {
  TIME_UP = 'TIME_UP',
  TAB_SWITCH = 'TAB_SWITCH',
}

/** Tabs over the candidate's answer sheet after submitting. */
export enum ECareerTestReviewFilter {
  ALL = 'ALL',
  CORRECT = 'CORRECT',
  WRONG = 'WRONG',
  SKIPPED = 'SKIPPED',
}

/** HR's call on a submitted test; matches the API. */
export enum ETestDecision {
  PASSED = 'PASSED',
  FAILED = 'FAILED',
}

/** How hard an MCQ question is; matches the API. HR picks one or more when sending a test. */
export enum EMcqLevel {
  BASIC = 'BASIC',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
}
