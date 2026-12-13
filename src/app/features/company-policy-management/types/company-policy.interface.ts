import { ICompanyPolicyManageDto } from './company-policy.dto';

/** One section on the reading page. */
export interface ICompanyPolicyReaderItem {
  id: string;
  /** The element id the contents list scrolls to. */
  anchorId: string;
  /** 1-based position. */
  number: number;
  title: string;
  content: string;
  /** "Version 2 · Updated by Asha Verma on Dec 13, 2026 10:42 AM" */
  metaText: string;
}

/** One row on HR's manage page. */
export interface ICompanyPolicyManageRow {
  policy: ICompanyPolicyManageDto;
  number: number;
  statusLabel: string;
  /** Version and who last changed it, when. */
  metaText: string;
  /** Who added it, when. */
  addedText: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

/** One version in the history drawer. */
export interface ICompanyPolicyVersionItem {
  id: string;
  label: string;
  title: string;
  metaText: string;
  note: string | null;
  content: string;
  isLatest: boolean;
}

export interface ICompanyPolicyHistoryDrawerData {
  policyId: string;
}
