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
}

/** How the candidate answers an offer; picks the popup. */
export enum ECareerOfferResponse {
  ACCEPT = 'ACCEPT',
  DECLINE = 'DECLINE',
  COUNTER = 'COUNTER',
}

/** Who took a step on an offer; matches the API. */
export enum EOfferActorType {
  HR = 'HR',
  CANDIDATE = 'CANDIDATE',
  SYSTEM = 'SYSTEM',
}
