/** Whose entries a person may file and list in a module (GET user-delegations/managed-users). */
export enum EManageScope {
  /** Only their own. */
  SELF = 'self',
  /** Their own plus the members delegated to them. */
  DELEGATED = 'delegated',
  /** Everyone: the office roles. */
  ALL = 'all',
}
