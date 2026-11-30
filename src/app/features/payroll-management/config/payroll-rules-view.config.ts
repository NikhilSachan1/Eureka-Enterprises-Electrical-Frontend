import { DEFAULT_BUTTON_CONFIG } from '@shared/config';
import { ICONS } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  EButtonSize,
  EButtonVariant,
  IButtonConfig,
  ITagConfig,
} from '@shared/types';

/** Status chip of a payroll rules version. */
export const PAYROLL_RULES_STATUS_TAG: Record<
  'CURRENT' | 'UPCOMING' | 'PAST',
  { label: string; config: ITagConfig }
> = {
  CURRENT: { label: 'Current', config: { severity: 'success', rounded: true } },
  UPCOMING: { label: 'Upcoming', config: { severity: 'info', rounded: true } },
  PAST: { label: 'Past', config: { severity: 'secondary', rounded: true } },
};

export const PAYROLL_RULES_ENABLED_TAG: Record<
  'on' | 'off',
  { label: string; config: ITagConfig }
> = {
  on: { label: 'Enabled', config: { severity: 'success', rounded: true } },
  off: { label: 'Disabled', config: { severity: 'secondary', rounded: true } },
};

const smallButton: Partial<IButtonConfig> = {
  ...DEFAULT_BUTTON_CONFIG,
  size: EButtonSize.SMALL,
  variant: EButtonVariant.OUTLINED,
};

export const PAYROLL_RULES_VERSION_BUTTONS: Record<
  'copy' | 'edit' | 'remove',
  Partial<IButtonConfig>
> = {
  copy: {
    ...smallButton,
    id: EButtonActionType.ADD,
    label: 'Copy as New Version',
    icon: ICONS.COMMON.COPY,
    severity: EButtonSeverity.SECONDARY,
    tooltip: 'Start a new version prefilled with these rules',
  },
  edit: {
    ...smallButton,
    id: EButtonActionType.EDIT,
    label: 'Edit',
    icon: ICONS.ACTIONS.PENCIL,
    severity: EButtonSeverity.SECONDARY,
    tooltip: 'Edit this upcoming version',
  },
  remove: {
    ...smallButton,
    id: EButtonActionType.DELETE,
    label: 'Remove',
    icon: ICONS.ACTIONS.TRASH,
    severity: EButtonSeverity.DANGER,
    tooltip: 'Remove this upcoming version',
  },
};

/** Sample monthly gross amounts offered in the calculation preview. */
export const PAYROLL_RULES_PREVIEW_GROSS_PRESETS: readonly number[] = [
  15000, 25000, 40000,
];

/** Versions fetched per page in the version picker. */
export const PAYROLL_RULES_VERSIONS_PAGE_SIZE = 10;
