/** Where a joining letter stands; matches the API. */
export enum EJoiningStatus {
  SENT = 'SENT',
  ACCEPTED = 'ACCEPTED',
  JOINED = 'JOINED',
  CANCELLED = 'CANCELLED',
}

/** One step of a joining letter; matches the API. */
export enum EJoiningEventKind {
  SENT = 'SENT',
  ACCEPTED = 'ACCEPTED',
  /** The offer terms changed: a new issue to accept. */
  REISSUED = 'REISSUED',
  JOINED = 'JOINED',
  CANCELLED = 'CANCELLED',
}
