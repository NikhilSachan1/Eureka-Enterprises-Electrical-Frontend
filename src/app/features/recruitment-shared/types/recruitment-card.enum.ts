/** Who reads a recruitment card: the same facts, told to HR or to the candidate. */
export enum ERecruitmentViewer {
  HR = 'HR',
  CANDIDATE = 'CANDIDATE',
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
