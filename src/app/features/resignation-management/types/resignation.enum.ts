/** How the employment ends; both are in the resignation list. */
export enum EExitType {
  RESIGNATION = 'RESIGNATION',
  TERMINATION = 'TERMINATION',
}

export enum EResignationStatus {
  SUBMITTED = 'SUBMITTED',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN',
  CANCELLED = 'CANCELLED',
  /** The employee left and was made active again; the exit stays as history. */
  REJOINED = 'REJOINED',
}

export enum EResignationEventKind {
  SUBMITTED = 'SUBMITTED',
  /** HR entered a resignation the employee gave outside the app. */
  RECORDED = 'RECORDED',
  /** HR ended the employment. */
  TERMINATED = 'TERMINATED',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN',
  /** HR changed the last working day or the notice decision. */
  CHANGED = 'CHANGED',
  CANCELLED = 'CANCELLED',
  /** HR made the employee active again after they left. */
  REJOINED = 'REJOINED',
}

export enum EResignationReason {
  BETTER_OPPORTUNITY = 'BETTER_OPPORTUNITY',
  PERSONAL = 'PERSONAL',
  HEALTH = 'HEALTH',
  HIGHER_STUDIES = 'HIGHER_STUDIES',
  RELOCATION = 'RELOCATION',
  OTHER = 'OTHER',
}

/** What HR does with notice days the employee does not serve. */
export enum EShortNoticeAction {
  RECOVER = 'RECOVER',
  WAIVE = 'WAIVE',
}

export enum EResignationNoticeSource {
  OFFER = 'OFFER',
  OFFER_PROBATION = 'OFFER_PROBATION',
  DEFAULT = 'DEFAULT',
  DEFAULT_PROBATION = 'DEFAULT_PROBATION',
}

/** The dialogs that ask for the last working day and the notice decision. */
export enum EResignationTermsAction {
  ACCEPT = 'ACCEPT',
  CHANGE = 'CHANGE',
}

/** The dialogs that ask only for a reason. */
export enum EResignationReasonAction {
  REJECT = 'REJECT',
  CANCEL = 'CANCEL',
  /** By the employee, before HR decides. */
  WITHDRAW = 'WITHDRAW',
}

/** What the header buttons of the list open. */
export enum EResignationHeaderAction {
  RECORD = 'recordResignation',
  TERMINATE = 'terminateEmployee',
}
