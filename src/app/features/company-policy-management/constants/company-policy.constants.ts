/** Same limits as the API. */
export const COMPANY_POLICY_LIMITS = {
  TITLE_MAX_LENGTH: 150,
  NOTE_MAX_LENGTH: 500,
} as const;

/** Prefix of each section's element id on the reading page. */
export const COMPANY_POLICY_ANCHOR_PREFIX = 'policy-';

export const COMPANY_POLICY_STATUS_LABELS = {
  ACTIVE: 'Active',
  HIDDEN: 'Hidden',
} as const;

export const COMPANY_POLICY_TEXT = {
  READER: {
    TITLE: 'Company Policy',
    SUBTITLE:
      'The rules every employee works by: leave, attendance, notice period, conduct and more',
    CONTENTS: 'Contents',
    EMPTY: 'No policy has been published yet.',
    UPDATED_META: (at: string): string => `Last updated on ${at}`,
  },
  MANAGE: {
    VERSION_META: (version: number, name: string, at: string): string =>
      `Version ${version} · Updated by ${name} on ${at}`,
    TITLE: 'Manage Company Policies',
    SUBTITLE:
      'Edit the policy sections employees and candidates read. Offer and appointment letters print the active ones.',
    EMPTY: 'No policy yet. Add the first section.',
    ADDED_META: (name: string, at: string): string =>
      `Added by ${name} on ${at}`,
    MOVE_UP: 'Move up',
    MOVE_DOWN: 'Move down',
    HISTORY: 'History',
    EDIT: 'Edit',
    HIDE: 'Hide',
    SHOW: 'Show',
    DELETE: 'Delete',
    PREVIEW: 'View as Employee',
    ADD: 'Add Policy',
  },
  HISTORY: {
    HEADER: (title: string): string => `History: ${title}`,
    SUBTITLE: 'Every saved version, newest first',
    VERSION: (version: number): string => `Version ${version}`,
    CURRENT: 'Current',
    META: (name: string, at: string): string => `Saved by ${name} on ${at}`,
    NOTE: 'What changed',
    SHOW_TEXT: 'Show text',
    EMPTY: 'No saved version.',
  },
  ADD: {
    TITLE: 'Add Policy',
    SUBTITLE:
      'It is shown to employees and candidates and printed in letters as soon as you save it.',
  },
  EDIT: {
    TITLE: 'Edit Policy',
    SUBTITLE:
      'Saving makes a new version. The old text stays in the history. Letters already accepted keep the text they had.',
  },
} as const;

export const COMPANY_POLICY_MESSAGES = {
  LOADING: {
    LOAD: {
      title: 'Loading policies',
      message: 'Fetching the company policy…',
    },
    ADD: { title: 'Adding policy', message: 'Saving and publishing it…' },
    EDIT: { title: 'Saving policy', message: 'Saving the new version…' },
    STATUS: { title: 'Saving', message: 'Updating the policy…' },
    DELETE: { title: 'Deleting policy', message: 'Removing it…' },
    REORDER: { title: 'Saving order', message: 'Moving the policy…' },
  },
  ERROR: {
    LOAD: 'Could not load the policies. Please try again.',
    ADD: 'Could not add the policy. Please try again.',
    EDIT: 'Could not save the policy. Please try again.',
    STATUS: 'Could not change the policy. Please try again.',
    DELETE: 'Could not delete the policy. Please try again.',
    REORDER: 'Could not save the order. Please try again.',
    HISTORY: 'Could not load the history. Please try again.',
  },
} as const;
