/** Which interview round; matches the API. */
export enum EInterviewRoundType {
  TECHNICAL = 'TECHNICAL',
  HR = 'HR',
  FINAL = 'FINAL',
}

/** How the interview happens; matches the API. */
export enum EInterviewMode {
  IN_PERSON = 'IN_PERSON',
  VIDEO = 'VIDEO',
  PHONE = 'PHONE',
}

/** Where a round stands; matches the API. */
export enum EInterviewStatus {
  SCHEDULED = 'SCHEDULED',
  /** Held, feedback written, result pending. */
  COMPLETED = 'COMPLETED',
  ON_HOLD = 'ON_HOLD',
  PASSED = 'PASSED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

/** The result HR gives; matches the API. */
export enum EInterviewResult {
  PASSED = 'PASSED',
  FAILED = 'FAILED',
  ON_HOLD = 'ON_HOLD',
}
