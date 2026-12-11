/** Where one version of an offer stands; matches the API. */
export enum EOfferStatus {
  SENT = 'SENT',
  COUNTERED = 'COUNTERED',
  ACCEPTED = 'ACCEPTED',
  DECLINED = 'DECLINED',
  REVISED = 'REVISED',
  WITHDRAWN = 'WITHDRAWN',
}

/** A step in the life of an offer version; matches the API. */
export enum EOfferEventKind {
  SENT = 'SENT',
  COUNTERED = 'COUNTERED',
  KEPT = 'KEPT',
  ACCEPTED = 'ACCEPTED',
  DECLINED = 'DECLINED',
  WITHDRAWN = 'WITHDRAWN',
  /** HR changed the terms of an accepted offer. */
  AMENDED = 'AMENDED',
}

/** A term HR can change after the offer is accepted; matches the API. */
export enum EOfferAmendField {
  DESIGNATION = 'DESIGNATION',
  WORK_LOCATION = 'WORK_LOCATION',
  JOINING_DATE = 'JOINING_DATE',
  IS_PROBATION = 'IS_PROBATION',
  PROBATION_MONTHS = 'PROBATION_MONTHS',
  PROBATION_NOTICE_DAYS = 'PROBATION_NOTICE_DAYS',
  NOTICE_PERIOD_DAYS = 'NOTICE_PERIOD_DAYS',
}

/** How the candidate answers an offer; picks the popup. */
export enum ECareerOfferResponse {
  ACCEPT = 'ACCEPT',
  DECLINE = 'DECLINE',
  COUNTER = 'COUNTER',
  /** Accept the joining letter that follows an accepted offer. */
  ACCEPT_JOINING = 'ACCEPT_JOINING',
}

/** Who took a step on an offer; matches the API. */
export enum EOfferActorType {
  HR = 'HR',
  CANDIDATE = 'CANDIDATE',
  SYSTEM = 'SYSTEM',
}
