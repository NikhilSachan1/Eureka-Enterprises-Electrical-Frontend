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
