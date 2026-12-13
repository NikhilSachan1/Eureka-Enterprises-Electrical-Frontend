import { APP_CONFIG } from '@core/config';
import { transformDateFormat } from '@shared/utility';
import {
  COMPANY_POLICY_ANCHOR_PREFIX,
  COMPANY_POLICY_STATUS_LABELS,
  COMPANY_POLICY_TEXT,
} from '../constants/company-policy.constants';
import {
  ICompanyPolicyManageDto,
  ICompanyPolicyVersionDto,
  ICompanyPolicyViewDto,
} from '../types/company-policy.dto';
import {
  ICompanyPolicyManageRow,
  ICompanyPolicyReaderItem,
  ICompanyPolicyVersionItem,
} from '../types/company-policy.interface';
import { ECompanyPolicyMove } from '../types/company-policy.enum';

/** "Dec 13, 2026 10:42 AM" */
export const formatPolicyDateTime = (value: string): string =>
  transformDateFormat(value, APP_CONFIG.DATE_FORMATS.DEFAULT_WITH_TIME);

const versionMeta = (policy: ICompanyPolicyViewDto): string =>
  COMPANY_POLICY_TEXT.MANAGE.VERSION_META(
    policy.version,
    policy.updatedByName,
    formatPolicyDateTime(policy.updatedAt)
  );

export const toPolicyReaderItems = (
  policies: ICompanyPolicyViewDto[]
): ICompanyPolicyReaderItem[] =>
  policies.map((policy, index) => ({
    id: policy.id,
    anchorId: `${COMPANY_POLICY_ANCHOR_PREFIX}${policy.id}`,
    number: index + 1,
    title: policy.title,
    content: policy.content,
    metaText: COMPANY_POLICY_TEXT.READER.UPDATED_META(
      formatPolicyDateTime(policy.updatedAt)
    ),
  }));

export const toPolicyManageRows = (
  policies: ICompanyPolicyManageDto[]
): ICompanyPolicyManageRow[] =>
  policies.map((policy, index) => ({
    policy,
    number: index + 1,
    statusLabel: policy.isActive
      ? COMPANY_POLICY_STATUS_LABELS.ACTIVE
      : COMPANY_POLICY_STATUS_LABELS.HIDDEN,
    metaText: versionMeta(policy),
    addedText: COMPANY_POLICY_TEXT.MANAGE.ADDED_META(
      policy.createdByName,
      formatPolicyDateTime(policy.createdAt)
    ),
    canMoveUp: index > 0,
    canMoveDown: index < policies.length - 1,
  }));

export const toPolicyVersionItems = (
  versions: ICompanyPolicyVersionDto[]
): ICompanyPolicyVersionItem[] =>
  versions.map((version, index) => ({
    id: version.id,
    label: COMPANY_POLICY_TEXT.HISTORY.VERSION(version.version),
    title: version.title,
    metaText: COMPANY_POLICY_TEXT.HISTORY.META(
      version.byName,
      formatPolicyDateTime(version.at)
    ),
    note: version.note,
    content: version.content,
    isLatest: index === 0,
  }));

/** The ids in their new order after moving one up or down; null when it cannot move. */
export const movePolicyId = (
  ids: string[],
  id: string,
  move: ECompanyPolicyMove
): string[] | null => {
  const from = ids.indexOf(id);
  const to = from + move;
  if (from < 0 || to < 0 || to >= ids.length) {
    return null;
  }
  const next = [...ids];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
};
