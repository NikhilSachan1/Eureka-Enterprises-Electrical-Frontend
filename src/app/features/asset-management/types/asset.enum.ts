export enum EAssetType {
  CALIBRATED = 'CALIBRATED',
  NON_CALIBRATED = 'NON_CALIBRATED',
}

export enum EAssetStatus {
  ASSIGNED = 'ASSIGNED',
  AVAILABLE = 'AVAILABLE',
  /** Nobody holds it and the office has it (return accepted, or back from repair / external party). */
  AT_OFFICE = 'AT_OFFICE',
  LOST = 'LOST',
  RETIRED = 'RETIRED',
  /** Out at a repair company; the holder stays responsible. */
  IN_REPAIR = 'IN_REPAIR',
  /** With a person who has no portal account; the holder stays responsible. */
  WITH_EXTERNAL_PARTY = 'WITH_EXTERNAL_PARTY',
}

/** Asset list tab: assigned to you, every asset, or handover still pending. */
export enum EAssetScope {
  MY = 'MY',
  ALL = 'ALL',
  PENDING = 'PENDING',
}
