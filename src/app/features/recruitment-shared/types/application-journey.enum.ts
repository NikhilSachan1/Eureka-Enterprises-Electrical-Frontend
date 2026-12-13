/** How far an application got on one step of the journey. */
export enum EJourneyStepState {
  DONE = 'DONE',
  /** The step the application is on, someone is working on it. */
  CURRENT = 'CURRENT',
  /** On this step, waiting for a decision. */
  WAITING = 'WAITING',
  FAILED = 'FAILED',
  /** Withdrawn here. */
  STOPPED = 'STOPPED',
  /** Passed by without it, e.g. no test was needed. */
  SKIPPED = 'SKIPPED',
  UPCOMING = 'UPCOMING',
}

/** Who has to act next, which sets the colour of the "what now" box. */
export enum ENextStepTone {
  /** The reader has something to do. */
  ACTION = 'ACTION',
  /** Someone else has to act. */
  WAITING = 'WAITING',
  GOOD = 'GOOD',
  CLOSED = 'CLOSED',
}
