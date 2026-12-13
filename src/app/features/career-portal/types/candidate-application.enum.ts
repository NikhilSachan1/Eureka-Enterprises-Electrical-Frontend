/** Matches the API. The candidate creates APPLIED and can withdraw; HR sets the rest. */
export enum ECandidateApplicationStatus {
  APPLIED = 'APPLIED',
  IN_REVIEW = 'IN_REVIEW',
  SHORTLISTED = 'SHORTLISTED',
  INTERVIEW = 'INTERVIEW',
  OFFERED = 'OFFERED',
  HIRED = 'HIRED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN',
}

/** The tabs on My applications. */
export enum ECareerApplicationFilter {
  ACTIVE = 'ACTIVE',
  CLOSED = 'CLOSED',
  ALL = 'ALL',
}

/** Who moved an application. Matches the API. */
export enum ECareerActorType {
  CANDIDATE = 'CANDIDATE',
  HR = 'HR',
  SYSTEM = 'SYSTEM',
}

/** A stage HR can skip. Matches the API. */
export enum ECareerSkipStage {
  TEST = 'TEST',
  INTERVIEW = 'INTERVIEW',
}

/** What the button on an activity row opens. */
export enum ECareerFeedActionKind {
  TEST = 'TEST',
  OFFER = 'OFFER',
  URL = 'URL',
}

/** The five stages a candidate sees: application (applied, review, shortlist), test, interview, offer, joining. */
export enum ECareerStage {
  APPLICATION = 'APPLICATION',
  TEST = 'TEST',
  INTERVIEW = 'INTERVIEW',
  OFFER = 'OFFER',
  JOINING = 'JOINING',
}
